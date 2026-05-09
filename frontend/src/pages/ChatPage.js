// import React, { useEffect, useState, useRef, useCallback } from 'react'
// import { useParams, useNavigate } from 'react-router-dom'
// import { io } from 'socket.io-client'
// import { useAuth } from '../context/AuthContext'
// import api from '../api/axiosInstance'

// const EMOJIS = ['😀','😂','😍','🥰','😎','🤔','😅','🤣','❤️','🔥','👍','👏',
//   '🙏','✅','💯','🎉','😊','😭','🥺','😤','🤩','😴','🤗','💪','🚀','⭐','🌈','🎯']

// export default function ChatPage() {
//   const { userId } = useParams()
//   const { user } = useAuth()
//   const navigate = useNavigate()

//   const [otherUser, setOtherUser] = useState(null)
//   const [messages, setMessages] = useState([])
//   const [text, setText] = useState('')
//   const [loading, setLoading] = useState(true)
//   const [showEmoji, setShowEmoji] = useState(false)
//   const [isTyping, setIsTyping] = useState(false)

//   const socketRef = useRef(null)
//   const bottomRef = useRef(null)
//   const typingTimerRef = useRef(null)
//   const textareaRef = useRef(null)

//   const [showConfirm, setShowConfirm] = useState(false)
// const [deleting, setDeleting] = useState(false)

//   // Scroll to bottom
//   const scrollToBottom = useCallback(() => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [])

//   useEffect(() => {
//     // Other user ki info fetch karo
//     const fetchData = async () => {
//       try {
//         const [usersRes, messagesRes] = await Promise.all([
//           api.get('/users'),
//           api.get(`/messages/${userId}`),
//         ])
//         const found = usersRes.data.find((u) => u._id === userId)
//         setOtherUser(found || { name: 'Unknown User', email: '' })
//         setMessages(messagesRes.data)
//       } catch (err) {
//         console.error('Failed to load chat:', err)
//       } finally {
//         setLoading(false)
//       }
//     }
//     fetchData()

//     // Socket setup
//     socketRef.current = io('http://localhost:5000')

//     socketRef.current.on('connect', () => {
//       socketRef.current.emit('user_online', user._id)
//     })

//     // Message receive karo
//     socketRef.current.on('receive_message', (msg) => {
//       setMessages((prev) => [...prev, msg])
//     })

//     socketRef.current.on('message_sent', (msg) => {
//       setMessages((prev) => [...prev, msg])
//     })

//     // Typing indicator
//     socketRef.current.on('user_typing', ({ senderId }) => {
//       if (senderId === userId) setIsTyping(true)
//     })
//     socketRef.current.on('user_stop_typing', () => setIsTyping(false))

//     return () => socketRef.current?.disconnect()
//   }, [userId, user._id])

//   useEffect(() => {
//     scrollToBottom()
//   }, [messages, scrollToBottom])

//   // Typing detect karo
//   const handleTextChange = (e) => {
//     setText(e.target.value)

//     socketRef.current?.emit('typing', {
//       receiverId: userId,
//       senderId: user._id,
//       senderName: user.name,
//     })

//     clearTimeout(typingTimerRef.current)
//     typingTimerRef.current = setTimeout(() => {
//       socketRef.current?.emit('stop_typing', { receiverId: userId })
//     }, 1500)
//   }

//   const sendMessage = async () => {
//     const trimmed = text.trim()
//     if (!trimmed) return

//     setText('')
//     socketRef.current?.emit('stop_typing', { receiverId: userId })

//     try {
//       // DB mein save karo + socket se bhejo
//       const { data } = await api.post('/messages', {
//         receiverId: userId,
//         text: trimmed,
//       })
//       socketRef.current?.emit('send_message', {
//         receiverId: userId,
//         message: data,
//       })
//     } catch (err) {
//       console.error('Send failed:', err)
//       setText(trimmed) // wapas restore karo
//     }
//   }

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault()
//       sendMessage()
//     }
//   }

//   const addEmoji = (emoji) => {
//     setText((prev) => prev + emoji)
//     setShowEmoji(false)
//     textareaRef.current?.focus()
//   }

//   const formatTime = (date) =>
//     new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

//   const getInitials = (name) =>
//     name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '??'

//   if (loading) return <div className="spinner" style={{ marginTop: '3rem' }} />

//   return (
//     <div className="chat-page" style={{ position: 'relative' }}>
//       {/* Header */}
//       <div className="chat-header">
//         <button className="back-btn" onClick={() => navigate('/')} aria-label="Go back">
//           ←
//         </button>
//         <div
//           className="user-avatar"
//           style={{ width: 38, height: 38, fontSize: 14, margin: 0 }}
//         >
//           {getInitials(otherUser?.name)}
//         </div>
//         <div className="chat-header-info">
//           <h2>{otherUser?.name}</h2>
//           <p className={isTyping ? 'typing-text' : ''}>
//             {isTyping ? 'typing...' : otherUser?.email}
//           </p>
//         </div>
//       </div>

//       {/* Messages */}
//       <div className="messages-area">
//         {messages.length === 0 && (
//           <div className="center" style={{ marginTop: '4rem' }}>
//             No messages yet. Say hi! 👋
//           </div>
//         )}

//         {messages.map((msg, i) => {
//           const isMine = msg.sender?._id === user._id || msg.sender === user._id
//           return (
//             <div key={msg._id || i} style={{ display: 'flex', flexDirection: 'column' }}>
//               <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'}`}>
//                 {msg.text}
//                 <div className="msg-time">{formatTime(msg.createdAt)}</div>
//               </div>
//             </div>
//           )
//         })}

//         <div ref={bottomRef} />
//       </div>

//       {/* Emoji picker */}
//       {showEmoji && (
//         <div className="emoji-picker">
//           {EMOJIS.map((emoji) => (
//             <button key={emoji} onClick={() => addEmoji(emoji)} aria-label={emoji}>
//               {emoji}
//             </button>
//           ))}
//         </div>
//       )}

//       {/* Input area */}
//       <div className="chat-input-area">
//         <button
//           className="emoji-btn"
//           onClick={() => setShowEmoji((prev) => !prev)}
//           aria-label="Emoji picker"
//         >
//           😊
//         </button>

//         <textarea
//           ref={textareaRef}
//           rows={1}
//           placeholder="Type a message..."
//           value={text}
//           onChange={handleTextChange}
//           onKeyDown={handleKeyDown}
//           maxLength={1000}
//         />

//         <button
//           className="send-btn"
//           onClick={sendMessage}
//           disabled={!text.trim()}
//           aria-label="Send message"
//         >
//           ➤
//         </button>
//       </div>
//     </div>
//   )
// }













import React, { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'
import api from '../api/axiosInstance'

const EMOJIS = ['😀','😂','😍','🥰','😎','🤔','😅','🤣','❤️','🔥','👍','👏',
  '🙏','✅','💯','🎉','😊','😭','🥺','😤','🤩','😴','🤗','💪','🚀','⭐','🌈','🎯']

export default function ChatPage() {
  const { userId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [otherUser, setOtherUser]   = useState(null)
  const [messages, setMessages]     = useState([])
  const [text, setText]             = useState('')
  const [loading, setLoading]       = useState(true)
  const [showEmoji, setShowEmoji]   = useState(false)
  const [isTyping, setIsTyping]     = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting]     = useState(false)

  const socketRef    = useRef(null)
  const bottomRef    = useRef(null)
  const typingTimerRef = useRef(null)
  const textareaRef  = useRef(null)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, messagesRes] = await Promise.all([
          api.get('/users'),
          api.get(`/messages/${userId}`),
        ])
        const found = usersRes.data.find((u) => u._id === userId)
        setOtherUser(found || { name: 'Unknown User', email: '' })
        setMessages(messagesRes.data)
      } catch (err) {
        console.error('Failed to load chat:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()

    socketRef.current = io('http://localhost:5000')

    socketRef.current.on('connect', () => {
      socketRef.current.emit('user_online', user._id)
    })

    socketRef.current.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    socketRef.current.on('message_sent', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    socketRef.current.on('user_typing', ({ senderId }) => {
      if (senderId === userId) setIsTyping(true)
    })
    socketRef.current.on('user_stop_typing', () => setIsTyping(false))

    return () => socketRef.current?.disconnect()
  }, [userId, user._id])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // ─── Delete chat ──────────────────────────────────────────
  const handleDeleteChat = async () => {
    setDeleting(true)
    try {
      await api.delete(`/messages/${userId}`)
      setMessages([])       // screen se hata do
      setShowConfirm(false) // popup band karo
    } catch (err) {
      console.error('Delete failed:', err)
    } finally {
      setDeleting(false)
    }
  }

  // ─── Typing ───────────────────────────────────────────────
  const handleTextChange = (e) => {
    setText(e.target.value)
    socketRef.current?.emit('typing', {
      receiverId: userId,
      senderId: user._id,
      senderName: user.name,
    })
    clearTimeout(typingTimerRef.current)
    typingTimerRef.current = setTimeout(() => {
      socketRef.current?.emit('stop_typing', { receiverId: userId })
    }, 1500)
  }

  // ─── Send message ─────────────────────────────────────────
  const sendMessage = async () => {
    const trimmed = text.trim()
    if (!trimmed) return
    setText('')
    socketRef.current?.emit('stop_typing', { receiverId: userId })
    try {
      const { data } = await api.post('/messages', {
        receiverId: userId,
        text: trimmed,
      })
      socketRef.current?.emit('send_message', {
        receiverId: userId,
        message: data,
      })
    } catch (err) {
      console.error('Send failed:', err)
      setText(trimmed)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const addEmoji = (emoji) => {
    setText((prev) => prev + emoji)
    setShowEmoji(false)
    textareaRef.current?.focus()
  }

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const getInitials = (name) =>
    name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '??'

  if (loading) return <div className="spinner" style={{ marginTop: '3rem' }} />

  return (
    <div className="chat-page" style={{ position: 'relative' }}>

      {/* ── Confirm Delete Popup ── */}
      {showConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0,
          width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 999,
        }}>
          <div style={{
            background: 'var(--surface)',
            border: '0.5px solid var(--border)',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '320px',
            width: '90%',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ marginBottom: 8, color: 'var(--text)', fontSize: 17 }}>
              Clear Chat?
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: '1.5rem', lineHeight: 1.5 }}>
              <strong>{otherUser?.name}</strong> ke saath sari chat delete ho
              jaayegi — DB se bhi. Yeh wapas nahi aayegi!
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setShowConfirm(false)}
                disabled={deleting}
                style={{
                  flex: 1, padding: '10px',
                  border: '0.5px solid var(--border)',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: 'var(--text)',
                  cursor: 'pointer', fontSize: 14,
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteChat}
                disabled={deleting}
                style={{
                  flex: 1, padding: '10px',
                  border: 'none', borderRadius: '8px',
                  background: '#d63f3f', color: '#fff',
                  cursor: deleting ? 'not-allowed' : 'pointer',
                  fontSize: 14,
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                {deleting ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className="chat-header">
        <button className="back-btn" onClick={() => navigate('/')} aria-label="Go back">
          ←
        </button>

        <div
          className="user-avatar"
          style={{ width: 38, height: 38, fontSize: 14, margin: 0 }}
        >
          {getInitials(otherUser?.name)}
        </div>

        <div className="chat-header-info">
          <h2>{otherUser?.name}</h2>
          <p className={isTyping ? 'typing-text' : ''}>
            {isTyping ? 'typing...' : otherUser?.email}
          </p>
        </div>

        {/* Clear Chat Button */}
        <button
          onClick={() => setShowConfirm(true)}
          title="Clear chat"
          style={{
            marginLeft: 'auto',
            padding: '7px 14px',
            border: '0.5px solid #f5c6c6',
            borderRadius: '8px',
            background: 'transparent',
            color: '#d63f3f',
            fontSize: '13px',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          🗑️ Clear
        </button>
      </div>

      {/* ── Messages ── */}
      <div className="messages-area">
        {messages.length === 0 && (
          <div className="center" style={{ marginTop: '4rem' }}>
            No messages yet. Say hi! 👋
          </div>
        )}

        {messages.map((msg, i) => {
          const isMine = msg.sender?._id === user._id || msg.sender === user._id
          return (
            <div key={msg._id || i} style={{ display: 'flex', flexDirection: 'column' }}>
              <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'}`}>
                {msg.text}
                <div className="msg-time">{formatTime(msg.createdAt)}</div>
              </div>
            </div>
          )
        })}

        <div ref={bottomRef} />
      </div>

      {/* ── Emoji Picker ── */}
      {showEmoji && (
        <div className="emoji-picker">
          {EMOJIS.map((emoji) => (
            <button key={emoji} onClick={() => addEmoji(emoji)} aria-label={emoji}>
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* ── Input Area ── */}
      <div className="chat-input-area">
        <button
          className="emoji-btn"
          onClick={() => setShowEmoji((prev) => !prev)}
          aria-label="Emoji picker"
        >
          😊
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Type a message..."
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          maxLength={1000}
        />

        <button
          className="send-btn"
          onClick={sendMessage}
          disabled={!text.trim()}
          aria-label="Send message"
        >
          ➤
        </button>
      </div>
    </div>
  )
}