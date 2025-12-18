'use client'
import { useState, useRef, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import styles from './page.module.css'

export default function ChatPage() {
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const messagesEndRef = useRef(null)

  const suggestedQuestions = [
    "What lifestyle changes can help reduce my diabetes risk?",
    "Can you explain what my assessment results mean?",
    "What foods should I eat or avoid based on my results?"
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    loadSessions()
  }, [])

  async function getToken() {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token
  }

  async function loadSessions() {
    setLoadingSessions(true)
    try {
      const token = await getToken()
      if (!token) return

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/sessions`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      const json = await res.json()
      if (res.ok) {
        setSessions(json.sessions || [])
      }
    } catch (error) {
      console.error('Failed to load sessions:', error)
    } finally {
      setLoadingSessions(false)
    }
  }

  async function loadSessionMessages(sessionId) {
    // Close sidebar on mobile/tablet
    if (window.innerWidth <= 768) {
      setSidebarOpen(false)
    }
    
    try {
      const token = await getToken()
      if (!token) return

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/sessions/${sessionId}/messages`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      const json = await res.json()
      if (res.ok) {
        const formattedMessages = json.messages.map(m => ({
          role: m.role,
          text: m.content
        }))
        setMessages(formattedMessages)
        setActiveSessionId(sessionId)
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  async function startNewChat() {
    setActiveSessionId(null)
    setMessages([])
    // Close sidebar on mobile/tablet
    if (window.innerWidth <= 768) {
      setSidebarOpen(false)
    }
  }

  async function deleteSession(sessionId, e) {
    e.stopPropagation()
    try {
      const token = await getToken()
      if (!token) return

      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/sessions/${sessionId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      
      setSessions(prev => prev.filter(s => s.id !== sessionId))
      if (activeSessionId === sessionId) {
        setActiveSessionId(null)
        setMessages([])
      }
    } catch (error) {
      console.error('Failed to delete session:', error)
    }
  }

  async function sendMessage(e, messageOverride = null) {
    e?.preventDefault()
    const messageToSend = messageOverride || input.trim()
    if (!messageToSend || loading) return
    
    const userMessage = messageToSend
    setInput('')
    setLoading(true)

    setMessages(prev => [...prev, { role: 'user', text: userMessage }])

    try {
      const token = await getToken()

      if (!token) {
        setMessages(prev => [...prev, { role: 'bot', text: 'Please log in to use the chat.' }])
        setLoading(false)
        return
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ 
            message: userMessage,
            session_id: activeSessionId 
          }),
        }
      )

      const json = await res.json()

      if (!res.ok) {
        throw new Error(json.detail || 'Something went wrong')
      }

      setMessages(prev => [...prev, { role: 'bot', text: json.reply }])
      
      // Update session ID if new session was created
      if (json.session_id && !activeSessionId) {
        setActiveSessionId(json.session_id)
        loadSessions()
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: `Sorry, I couldn't process that. ${error.message}` }])
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function handleSuggestedClick(question) {
    sendMessage(null, question)
  }

  function formatDate(dateString) {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className={styles.sidebarOverlay} 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <h2 className={styles.sidebarTitle}>Chat History</h2>
          <button 
            className={styles.newChatBtn}
            onClick={startNewChat}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            New Chat
          </button>
        </div>

        <div className={styles.sessionsList}>
          {loadingSessions ? (
            <div className={styles.sessionsLoading}>
              <div className={styles.miniSpinner}></div>
              <span>Loading...</span>
            </div>
          ) : sessions.length === 0 ? (
            <div className={styles.noSessions}>
              <p>No conversations yet</p>
              <span>Start a new chat to begin</span>
            </div>
          ) : (
            sessions.map(session => (
              <div
                key={session.id}
                className={`${styles.sessionItem} ${activeSessionId === session.id ? styles.sessionActive : ''}`}
                onClick={() => loadSessionMessages(session.id)}
              >
                <div className={styles.sessionIcon}>💬</div>
                <div className={styles.sessionInfo}>
                  <p className={styles.sessionTitle}>{session.title}</p>
                  <span className={styles.sessionDate}>{formatDate(session.updated_at)}</span>
                </div>
                <button 
                  className={styles.deleteBtn}
                  onClick={(e) => deleteSession(session.id, e)}
                  title="Delete conversation"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className={styles.container}>
        <div className={styles.header}>
          {/* Mobile toggle */}
          <button 
            className={styles.sidebarToggle}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="3" x2="9" y2="21"></line>
            </svg>
          </button>

          <div className={styles.headerContent}>
            <h1 className={styles.title}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              Health Assistant
            </h1>
            <p className={styles.subtitle}>Ask questions about your assessment results</p>
          </div>
        </div>

        <div className={styles.chatContainer}>
          <div className={styles.messagesArea}>
            {messages.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>💬</div>
                <p className={styles.emptyText}>Start a conversation</p>
                <p className={styles.emptyHint}>Click a suggestion below or type your own question</p>
                
                <div className={styles.suggestions}>
                  {suggestedQuestions.map((question, i) => (
                    <button
                      key={i}
                      className={styles.suggestionBtn}
                      onClick={() => handleSuggestedClick(question)}
                      disabled={loading}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((m, i) => (
                  <div 
                    key={i} 
                    className={`${styles.message} ${m.role === 'user' ? styles.userMessage : styles.botMessage}`}
                  >
                    <div className={styles.messageLabel}>
                      {m.role === 'user' ? 'You' : 'Assistant'}
                    </div>
                    <div className={styles.messageText}>{m.text}</div>
                  </div>
                ))}
                {loading && (
                  <div className={styles.typingIndicator}>
                    <div className={styles.typingDot}></div>
                    <div className={styles.typingDot}></div>
                    <div className={styles.typingDot}></div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <form className={styles.inputArea} onSubmit={sendMessage}>
            <input
              className={styles.input}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={loading}
            />
            <button 
              type="submit" 
              className={styles.sendButton} 
              disabled={loading || !input.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
              <span>Send</span>
            </button>
          </form>
        </div>

        <div className={styles.disclaimer}>
          <span className={styles.disclaimerIcon}>⚠️</span>
          This assistant provides general guidance only, not medical advice. Always consult a healthcare professional.
        </div>
      </div>
    </div>
  )
}