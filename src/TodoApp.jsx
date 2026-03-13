import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';

const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  // Fetch user and tasks on mount
  useEffect(() => {
    const getUserAndTasks = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUser(user);
        fetchTasks(user.id);
      } else {
        navigate('/');
      }
    };
    getUserAndTasks();
  }, [navigate]);

  const fetchTasks = async (userId) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      message.error('Error fetching tasks: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || !currentUser) return;
    
    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([{ 
          text: inputValue, 
          user_id: currentUser.id, 
          completed: false 
        }])
        .select();

      if (error) throw error;
      
      setTasks([data[0], ...tasks]);
      setInputValue('');
    } catch (error) {
      message.error('Failed to add task: ' + error.message);
    }
  };

  const toggleTask = async (id, currentStatus) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ completed: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      
      setTasks(tasks.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
      ));
    } catch (error) {
      message.error('Failed to update task: ' + error.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setTasks(tasks.filter(task => task.id !== id));
    } catch (error) {
      message.error('Failed to delete task: ' + error.message);
    }
  };

  const clearCompleted = async () => {
    const completedIds = tasks.filter(t => t.completed).map(t => t.id);
    if (completedIds.length === 0) return;

    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .in('id', completedIds);

      if (error) throw error;
      
      setTasks(tasks.filter(task => !task.completed));
      message.success('Cleared completed tasks');
    } catch (error) {
      message.error('Failed to clear tasks: ' + error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const activeCount = tasks.filter(task => !task.completed).length;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex flex-col p-6 shadow-2xl z-10 transition-all">
        <div className="mb-10">
          <h1 className="text-2xl font-bold tracking-tight mb-2">Todo Pro</h1>
          <div className="h-1 w-12 bg-indigo-400 rounded-full"></div>
        </div>

        <div className="flex-1 space-y-8">
          {/* Status Section */}
          <div>
            <p className="text-xs uppercase tracking-widest text-indigo-300 font-semibold mb-4">Status</p>
            <div className="bg-indigo-800/50 rounded-xl p-4 border border-indigo-700">
              <span className="text-3xl font-bold">{activeCount}</span>
              <p className="text-indigo-300 text-sm mt-1">items left to do</p>
            </div>
          </div>

          {/* Filters Section */}
          <div>
            <p className="text-xs uppercase tracking-widest text-indigo-300 font-semibold mb-4">Filters</p>
            <nav className="space-y-2">
              {['all', 'active', 'completed'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`w-full flex items-center px-4 py-3 rounded-xl capitalize transition-all duration-200 ${
                    filter === type 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 translate-x-1' 
                    : 'text-indigo-100 hover:bg-indigo-800 hover:text-white'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    type === 'all' ? 'bg-blue-400' : type === 'active' ? 'bg-yellow-400' : 'bg-green-400'
                  }`}></div>
                  {type}
                </button>
              ))}
            </nav>
          </div>

          {/* Actions Section */}
          <div>
            <p className="text-xs uppercase tracking-widest text-indigo-300 font-semibold mb-4">Actions</p>
            <button
              onClick={clearCompleted}
              className="w-full flex items-center px-4 py-3 rounded-xl text-red-300 hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/30 transition-all"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear Completed
            </button>
          </div>
        </div>

        {/* User Info & Logout */}
        <div className="pt-6 border-t border-indigo-800">
          <div className="mb-4 px-2 overflow-hidden text-ellipsis whitespace-nowrap text-xs text-indigo-400">
            {currentUser?.email}
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl border border-indigo-700 hover:bg-indigo-800 transition-colors text-indigo-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-white">
        {/* Header */}
        <header className="h-16 border-b border-slate-100 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md">
          <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">
            {filter === 'all' ? 'All Tasks' : `${filter} Tasks`}
          </p>
          <div className="flex items-center space-x-2">
            <span className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs uppercase">
              {currentUser?.email?.substring(0, 2) || 'UI'}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 max-w-4xl w-full mx-auto">
          {/* Add Task Input */}
          <div className="mb-10">
            <form onSubmit={addTask} className="relative group">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Write your next task..."
                className="w-full pl-6 pr-24 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 text-slate-800 text-lg placeholder-slate-300 transition-all outline-none shadow-sm"
              />
              <button
                type="submit"
                className="absolute right-3 top-3 bottom-3 px-8 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 active:scale-95 transition-all outline-none"
              >
                Add Task
              </button>
            </form>
          </div>

          {/* Task List */}
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-100">
                <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 012 2v0a2 2 0 01-2 2h-2a2 2 0 00-2 2v0a2 2 0 002 2h2a2 2 0 012 2v0" />
                </svg>
                <p className="text-lg font-medium">Nothing to see in {filter}</p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div 
                  key={task.id} 
                  className={`group flex items-center justify-between p-5 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 hover:shadow-md transition-all ${task.completed ? 'bg-slate-50/50' : ''}`}
                >
                  <div className="flex items-center space-x-4 flex-1 cursor-pointer" onClick={() => toggleTask(task.id, task.completed)}>
                    <div className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all ${
                      task.completed 
                      ? 'bg-indigo-500 border-indigo-500 text-white' 
                      : 'border-slate-200 group-hover:border-indigo-400'
                    }`}>
                      {task.completed && (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-lg font-semibold transition-all ${
                      task.completed ? 'line-through text-slate-300 decoration-slate-400' : 'text-slate-700'
                    }`}>
                      {task.text}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 rounded-xl transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TodoApp;
