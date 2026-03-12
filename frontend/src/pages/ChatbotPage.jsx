import { useState, useRef, useEffect } from 'react'
import { chatApi } from '../services/api'
import { Send, Brain, Sparkles } from 'lucide-react'

const SUGGESTIONS = [
  'How many individuals are at high risk?',
  'Which department has the highest risk?',
  'What is the average risk score overall?',
  'Give me intervention recommendations',
  'What are the main stress indicators?',
  'Show me critical cases breakdown',
]

export default function ChatbotPage() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: "Hello! I'm MindGuard AI, your intelligent mental health analytics assistant. I have real-time access to your organization's data and can provide insights on risk levels, department breakdowns, intervention strategies, and more. What would you like to know?"
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(p => [...p, { role: 'user', text: msg }])
    setLoading(true)
    try {
      const { data } = await chatApi.send(msg)
      setMessages(p => [...p, { role: 'assistant', text: data.response }])
    } catch {
      setMessages(p => [...p, { role: 'assistant', text: 'Sorry, I encountered an error. Please try again.' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="animate-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <h1 className="page-title">AI Assistant</h1>
        <p className="page-subtitle">Data-driven insights powered by real-time analytics</p>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              {msg.role === 'assistant' && (
                <div style={{ width: '32px', height: '32px', background: 'var(--teal-dim)', border: '1px solid rgba(0,212,180,0.3)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal)', flexShrink: 0 }}>
                  <Brain size={16} />
                </div>
              )}
              <div style={{
                maxWidth: '70%', padding: '12px 16px', borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                background: msg.role === 'user' ? 'var(--teal-dim)' : 'var(--bg-secondary)',
                border: `1px solid ${msg.role === 'user' ? 'rgba(0,212,180,0.2)' : 'var(--border)'}`,
                fontSize: '14px', lineHeight: '1.65', color: 'var(--text-primary)',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', background: 'var(--teal-dim)', border: '1px solid rgba(0,212,180,0.3)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal)' }}>
                <Brain size={16} />
              </div>
              <div style={{ padding: '14px 18px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--teal)', animation: 'spin 1s ease-in-out infinite', animationDelay: `${i * 0.15}s', opacity: 0.6` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div style={{ padding: '12px 0', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={12} />Suggested questions
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SUGGESTIONS.map(s => (
                <button key={s} className="btn btn-secondary btn-sm" onClick={() => send(s)} style={{ fontSize: '12px' }}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px' }}>
          <input
            className="form-input" style={{ flex: 1 }}
            placeholder="Ask about risk levels, departments, interventions..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || loading}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
