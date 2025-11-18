import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import axios from 'axios'

function App () {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hi! I'm your AI assistant. Ask me anything."
    }
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  const hasUserMessage = useMemo(
    () => messages.some(m => m.role === 'user'),
    [messages]
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleKeyDown (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function pushMessage (role, content) {
    setMessages(prev => [
      ...prev,
      { id: `${role}-${Date.now()}`, role, content }
    ])
  }

  function newChat () {
    setError('')
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hi! I'm your AI assistant. Ask me anything."
      }
    ])
  }

  async function sendMessage () {
    const question = input.trim()
    if (!question || loading) return
    setError('')

    // Optimistic update: show user message
    pushMessage('user', question)
    setInput('')
    setLoading(true)

    // Guard: API key not set
    if (!apiKey) {
      pushMessage(
        'assistant',
        'Missing API key. Set VITE_GEMINI_API_KEY in a .env file (never commit secrets).'
      )
      setLoading(false)
      return
    }

    try {
      const response = await axios({
        url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        data: {
          contents: [
            {
              parts: [
                {
                  text: question
                }
              ]
            }
          ]
        }
      })

      const text =
        response?.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Sorry, I could not generate a response.'
      pushMessage('assistant', text)
    } catch (err) {
      console.error(err)
      setError('Request failed. Please try again.')
      pushMessage(
        'assistant',
        'I had trouble answering that. Mind asking differently?'
      )
    } finally {
      setLoading(false)
    }
  }

  // Auto-resize textarea height
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }, [input])

  return (
    <div className='app'>
      <div className='chat-container'>
        <header className='chat-header'>
          <div className='brand'>
            <div className='brand-logo'>🤖</div>
            <div className='brand-text'>
              <h1>Chat AI</h1>
              
            </div>
           
          </div>
          <div className='header-actions'>
            <button
              className='ghost-btn'
              onClick={newChat}
              title='Start a new chat'
            >
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M12 5V19M5 12H19'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                />
              </svg>
              New Chat
            </button>
            <button
              className='clear-btn'
              onClick={() => setMessages([])}
              title='Clear all messages'
            >
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M6 6L18 18M6 18L18 6'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                />
              </svg>
              Clear
            </button>
          </div>
        </header>

        <main className='messages' role='log' aria-live='polite'>
          {!hasUserMessage && (
            <section
              className='empty-state'
              aria-label='Overview and quick prompts'
            >
              <div className='welcome-card'>
                <h2>Welcome to Chat AI</h2>
                
                <div className='chips'>
                  {[
                    'Summarize this article: https://example.com',
                    'Draft a polite email to reschedule a meeting',
                    'Explain React hooks with a short example',
                    'Give me 5 ideas for a weekend project'
                  ].map((t, i) => (
                    <button
                      key={i}
                      className='chip'
                      onClick={() => setInput(t)}
                      aria-label={`Use prompt: ${t}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <ul className='bullets'>
                  <li >Enter sends • Shift+Enter adds a new line</li>
                  <li>Your API key is never stored in this app</li>
                  <li>Use Clear to reset or New Chat to start fresh</li>
                </ul>
              </div>
            </section>
          )}
          {messages.map(m => (
            <div key={m.id} className={`message ${m.role}`}>
              <div className='avatar' aria-hidden>
                {m.role === 'assistant' ? '🤖' : '👤'}
              </div>
              <div className='message-content'>
                <div className='bubble'>{m.content}</div>
                <div className='timestamp'>
                  {new Date(
                    parseInt(m.id.split('-')[1]) || Date.now()
                  ).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className='message assistant'>
              <div className='avatar' aria-hidden>
                🤖
              </div>
              <div className='message-content'>
                <div className='bubble typing'>
                  <span className='dot' />
                  <span className='dot' />
                  <span className='dot' />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </main>

        <footer className='composer'>
          {error && (
            <div className='error' role='status'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M12 8V12M12 16H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                />
              </svg>
              {error}
            </div>
          )}
          <div className='input-container'>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Type your message...'
              rows={1}
              className='input-field'
            />
            <button
              className='send-btn'
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              aria-label='Send message'
              title='Send'
            >
              <svg
                width='20'
                height='20'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path
                  d='M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </button>
          </div>
          <p className='hint'>
            Press Enter to send • Shift+Enter for a new line
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App
