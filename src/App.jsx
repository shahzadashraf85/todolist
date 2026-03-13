import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import LoginPage from './LoginPage'
import TodoApp from './TodoApp'
import SignUpPage from './SignUpPage'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={!session ? <LoginPage onLogin={(user) => console.log(user)} /> : <Navigate to="/todo" />} 
        />
        <Route 
          path="/signup" 
          element={!session ? <SignUpPage /> : <Navigate to="/todo" />} 
        />
        <Route 
          path="/todo" 
          element={session ? <TodoApp /> : <Navigate to="/" />} 
        />
      </Routes>
    </Router>
  )
}

export default App
