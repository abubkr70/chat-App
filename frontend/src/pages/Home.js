import React, { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { io } from 'socket.io-client'
import api from '../api/axiosInstance'
import { useDarkMode } from '../context/useDarkMode'

export default function Home() {
  const { user, logout } = useAuth()
  const { dark, toggle } = useDarkMode()
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const socketRef = useRef(null)

  useEffect(() => {
    // Saare users fetch karo
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/users')
            console.log('Users data:', data) 
        setUsers(data)
      } catch (err) {
        console.error('Failed to fetch users:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()

    // Socket connection
    socketRef.current = io('http://localhost:5000')
    socketRef.current.on('connect', () => {
      socketRef.current.emit('user_online', user._id)
    })
    socketRef.current.on('online_users', (ids) => {
      setOnlineUsers(ids)
    })

    return () => socketRef.current?.disconnect()
  }, [user._id])

  const handleLogout = () => {
    socketRef.current?.disconnect()
    logout()
    navigate('/login')
  }

  const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}

  return (
    <div className="home-page">
      <div className="home-header">
        <div>
          <h1>💬 ChatApp</h1>
          <span>Hello, {user.name}!</span>
        </div>
          <div style={{ display: 'flex', gap: '8px' }}>
    {/* Dark mode toggle */}
    <button className="logout-btn" onClick={toggle}>
      {dark ? '☀️ Light' : '🌙 Dark'}
    </button>
    </div>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: '1rem' }}>
        {users.length} user{users.length !== 1 ? 's' : ''} — click to chat
      </p>

      {loading ? (
        <div className="spinner" />
      ) : users.length === 0 ? (
        <div className="center">No other users yet. Share the app!</div>
      ) : (
        <div className="users-grid">
          {users.map((u) => (
            <Link to={`/chat/${u._id}`} className="user-card" key={u._id}>
              <div className="user-avatar">
                {getInitials(u.name)}
                {onlineUsers.includes(u._id) && (
                  <span className="online-dot" title="Online" />
                )}
              </div>
              <h3>{u.name}</h3>
              <p>{u.email}</p>
              {onlineUsers.includes(u._id) && (
                <p className="online-label">● Online</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
