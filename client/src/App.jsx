import { useEffect, useRef, useState } from 'react'
import { ArrowUp, BriefcaseBusiness, Check, ChevronDown, Copy, ExternalLink, Menu, MessageCircle, PanelLeft, Plus, RotateCcw, Sparkles, X } from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const suggestedPrompts = [
  { icon: BriefcaseBusiness, title: 'Explore the work', prompt: "Walk me through Sanskar's most notable projects." },
  { icon: Sparkles, title: 'Meet Sanskar', prompt: "Tell me about Sanskar's background and experience." },
  { icon: MessageCircle, title: 'Technical depth', prompt: "What are Sanskar's strongest technical skills?" },
]

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const resetChat = () => { setMessages([]); setInput(''); setSidebarOpen(false) }

  const sendMessage = async (preset) => {
    const message = (preset ?? input).trim()
    if (!message || isLoading) return
    const userMessage = { id: crypto.randomUUID(), role: 'user', content: message }
    const assistantId = crypto.randomUUID()
    const history = messages.filter(({ content }) => content).map(({ role, content }) => ({ role, content }))
    setMessages((current) => [...current, userMessage, { id: assistantId, role: 'assistant', content: '', loading: true }])
    setInput(''); setIsLoading(true); setSidebarOpen(false)
    try {
      const response = await fetch(`${API_URL}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message, history }) })
      if (!response.ok || !response.body) throw new Error('The assistant could not answer right now.')
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let answer = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        answer += decoder.decode(value, { stream: true })
        setMessages((current) => current.map((item) => item.id === assistantId ? { ...item, content: answer } : item))
      }
      answer += decoder.decode()
      setMessages((current) => current.map((item) => item.id === assistantId ? { ...item, content: answer, loading: false } : item))
    } catch (error) {
      setMessages((current) => current.map((item) => item.id === assistantId ? { ...item, content: error.message, loading: false, error: true } : item))
    } finally { setIsLoading(false) }
  }

  const handleSubmit = (event) => { event.preventDefault(); sendMessage() }
  const handleKeyDown = (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage() } }
  const copyMessage = async (message) => { await navigator.clipboard.writeText(message.content); setCopiedId(message.id); setTimeout(() => setCopiedId(null), 1600) }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top"><div className="brand-mark">SO</div><div className="brand-copy"><strong>Sanskar Omer</strong><span>Portfolio assistant</span></div><button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <button className="new-chat" onClick={resetChat}><Plus size={17} /><span>New conversation</span><span className="shortcut">⌘ K</span></button>
        <div className="sidebar-label">Recent</div>
        <button className="conversation active" onClick={resetChat}><MessageCircle size={16} /><span>{messages.length ? 'Portfolio conversation' : 'Ask about Sanskar'}</span></button>
        <div className="sidebar-footer"><div className="availability"><span /> Available for opportunities</div><div className="social-links"><a href="https://github.com/SanskarOmer" target="_blank" rel="noreferrer" aria-label="GitHub"><ExternalLink size={17} /></a><a href="https://www.linkedin.com/in/sanskaromer" target="_blank" rel="noreferrer" aria-label="LinkedIn"><ExternalLink size={17} /></a></div></div>
      </aside>

      <main className="chat-area">
        <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={19} /></button><button className="icon-button desktop-toggle" aria-label="Toggle sidebar"><PanelLeft size={18} /></button><div className="model-select">Portfolio AI <ChevronDown size={14} /></div><div className="topbar-actions"><span className="live-pill"><span /> Online</span><button className="icon-button" onClick={resetChat} aria-label="New conversation"><RotateCcw size={17} /></button></div></header>
        <section className={`conversation-view ${messages.length ? 'has-messages' : ''}`}>
          {!messages.length ? <div className="welcome"><div className="welcome-orbit"><div className="welcome-mark">SO</div></div><p className="eyebrow">A conversation with</p><h1>Sanskar Omer<span>.</span></h1><p className="welcome-copy">Ask me anything about Sanskar's work, projects, skills, and journey as a full-stack developer.</p><div className="prompt-grid">{suggestedPrompts.map(({ icon: Icon, title, prompt }) => <button className="prompt-card" key={title} onClick={() => sendMessage(prompt)}><Icon size={18} /><span><strong>{title}</strong><small>{prompt}</small></span><ArrowUp size={15} className="prompt-arrow" /></button>)}</div></div> : <div className="message-list">{messages.map((message) => <article className={`message-row ${message.role}`} key={message.id}><div className={`avatar ${message.role}`}>{message.role === 'assistant' ? 'SO' : 'You'}</div><div className="message-body"><div className="message-meta"><strong>{message.role === 'assistant' ? 'Portfolio AI' : 'You'}</strong><span>{message.role === 'assistant' ? 'Personal assistant' : 'Just now'}</span></div><div className={`message-content ${message.error ? 'error' : ''}`}>{message.content || <span className="typing-dots"><i /><i /><i /></span>}{message.loading && message.content && <span className="cursor" />}</div>{message.role === 'assistant' && message.content && !message.loading && !message.error && <button className="copy-button" onClick={() => copyMessage(message)}>{copiedId === message.id ? <Check size={13} /> : <Copy size={13} />} {copiedId === message.id ? 'Copied' : 'Copy'}</button>}</div></article>)}<div ref={bottomRef} /></div>}
        </section>
        <div className="composer-wrap"><form className="composer" onSubmit={handleSubmit}><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder="Ask anything about Sanskar..." rows="1" disabled={isLoading} /><div className="composer-bottom"><span className="composer-hint">Shift + Enter for a new line</span><button className="send-button" type="submit" disabled={!input.trim() || isLoading} aria-label="Send message"><ArrowUp size={18} /></button></div></form><p className="disclaimer">Portfolio AI can make mistakes. Check important information with Sanskar.</p></div>
      </main>
      {sidebarOpen && <button className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" />}
    </div>
  )
}

export default App
