import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import { useNavigate } from 'react-router-dom';

const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, completed
  const navigate = useNavigate();

  const addTask = (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newTask = {
      id: Date.now(),
      text: inputValue,
      completed: false,
    };
    
    setTasks([...tasks, newTask]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed));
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-extrabold text-indigo-900 tracking-tight">Todo List</h1>
          <button 
            onClick={handleLogout}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            Logout
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-indigo-50">
          {/* Add Task Input */}
          <form onSubmit={addTask} className="p-6 border-b border-indigo-50 bg-white">
            <div className="flex space-x-3">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-3 bg-indigo-50/50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 text-indigo-900 placeholder-indigo-300 transition-all outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-200"
              >
                Add
              </button>
            </div>
          </form>

          {/* Task List */}
          <ul className="divide-y divide-indigo-50 max-h-[400px] overflow-y-auto">
            {filteredTasks.length === 0 ? (
              <li className="p-10 text-center text-indigo-300 italic">
                No tasks to show.
              </li>
            ) : (
              filteredTasks.map(task => (
                <li 
                  key={task.id} 
                  className={`group flex items-center justify-between p-4 hover:bg-indigo-50/30 transition-colors ${task.completed ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-center space-x-4 flex-1 cursor-pointer" onClick={() => toggleTask(task.id)}>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      task.completed ? 'bg-indigo-500 border-indigo-500' : 'border-indigo-200 group-hover:border-indigo-400'
                    }`}>
                      {task.completed && (
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-lg font-medium transition-all ${
                      task.completed ? 'line-through text-indigo-400' : 'text-indigo-800'
                    }`}>
                      {task.text}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-indigo-300 hover:text-red-500 lg:opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </li>
              ))
            )}
          </ul>

          {/* Footer / Filters */}
          <div className="p-4 bg-indigo-50/30 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 text-sm font-medium text-indigo-400 border-t border-indigo-100">
            <span>{activeCount} items left</span>
            
            <div className="flex space-x-1">
              {['all', 'active', 'completed'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilter(type)}
                  className={`px-3 py-1 rounded-md capitalize transition-all ${
                    filter === type ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-indigo-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <button
              onClick={clearCompleted}
              className="hover:text-red-500 transition-colors"
            >
              Clear Completed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoApp;
