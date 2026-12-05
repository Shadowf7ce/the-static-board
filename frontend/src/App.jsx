import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const FILTERS = ['active', 'new', 'unresolved', 'closed']

function App() {
  const [discussions, setDiscussions] = useState([])
  const [activeFilter, setActiveFilter] = useState('active')
  const [search, setSearch] = useState('')
  const [selectedDiscussion, setSelectedDiscussion] = useState(null)
  const [view, setView] = useState('board')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showComposer, setShowComposer] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState('Observations')
  const [author, setAuthor] = useState('anonymous')
  const [reply, setReply] = useState('')
  const [notice, setNotice] = useState('')
  const [analytics, setAnalytics] = useState(null)

  async function loadDiscussions() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API}/discussions`)
      if (!response.ok) throw new Error('The archive could not be reached.')
      setDiscussions(await response.json())
    } catch (err) {
      setError(`${err.message} Check that the backend is running on port 5000.`)
    } finally { setLoading(false) }
  }

  async function loadAnalytics() {
    try {
      const response = await fetch(`${API}/analytics/summary`)
      if (!response.ok) throw new Error('Analytics unavailable')
      setAnalytics(await response.json())
    } catch { setAnalytics(null) }
  }

  useEffect(() => { loadDiscussions(); loadAnalytics() }, [])

  const visibleDiscussions = useMemo(() => discussions
    .filter(item => activeFilter === 'all' || item.status === activeFilter)
    .filter(item => `${item.title} ${item.preview} ${item.category} ${item.author}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)), [discussions, activeFilter, search])

  async function createDiscussion(event) {
    event.preventDefault()
    try {
      const response = await fetch(`${API}/discussions`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({title, body, category, author}) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not create record')
      setTitle(''); setBody(''); setShowComposer(false); setActiveFilter('new'); setView('board')
      setNotice('New record added to the archive.')
      await loadDiscussions(); await loadAnalytics()
    } catch (err) { setNotice(err.message) }
  }

  async function addReply(event) {
    event.preventDefault()
    if (!selectedDiscussion || !reply.trim()) return
    try {
      const response = await fetch(`${API}/discussions/${selectedDiscussion.id}/replies`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({author, body:reply}) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not add response')
      setReply(''); setSelectedDiscussion(result); await loadDiscussions(); await loadAnalytics()
    } catch (err) { setNotice(err.message) }
  }

  async function updateStatus(status) {
    try {
      const response = await fetch(`${API}/discussions/${selectedDiscussion.id}`, {method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({status})})
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not update status')
      setSelectedDiscussion(result); await loadDiscussions(); await loadAnalytics()
    } catch (err) { setNotice(err.message) }
  }

  const counts = FILTERS.reduce((out, status) => ({...out, [status]:discussions.filter(d=>d.status===status).length}), {})

  return <div className="site-shell">
    <header className="site-header">
      <div className="header-top">
        <a className="wordmark" href="#board" onClick={e=>{e.preventDefault();setView('board');setSelectedDiscussion(null)}}>THE STATIC BOARD<span>.</span></a>
        <span className="connection-status"><span className="status-dot"/> CONNECTION ESTABLISHED</span>
      </div>
      <div className="header-description"><p>A place for things that don't quite add up.</p><span>INDEPENDENT ARCHIVE / EST. 2026</span></div>
    </header>
    <nav className="main-nav" aria-label="Main navigation">
      <div className="nav-links"><button className={`nav-link ${view==='board'?'selected':''}`} onClick={()=>{setView('board');setSelectedDiscussion(null)}}>ARCHIVE</button><button className={`nav-link ${view==='analytics'?'selected':''}`} onClick={()=>{setView('analytics');setSelectedDiscussion(null);loadAnalytics()}}>ANALYTICS</button></div>
      <button className="nav-action" onClick={()=>setShowComposer(true)}>＋ NEW RECORD</button>
    </nav>
    <main className="board">
      {notice && <div className="notice-toast" role="status">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
      {view==='analytics' ? <AnalyticsView analytics={analytics} discussions={discussions} /> : selectedDiscussion ? <section className="discussion-detail">
        <button className="back-button" onClick={()=>setSelectedDiscussion(null)}>← BACK TO DISCUSSIONS</button>
        <div className="detail-heading"><p className="eyebrow">ARCHIVE RECORD / {selectedDiscussion.id}</p><h1>{selectedDiscussion.title}</h1><div className="detail-meta"><span>FILED BY / {selectedDiscussion.author}</span><span>{selectedDiscussion.category}</span><span className={`thread-status status-${selectedDiscussion.status}`}>{selectedDiscussion.status}</span></div></div>
        <div className="post-with-attachment"><article className="original-post"><div className="post-label">ORIGINAL RECORD</div><p>{selectedDiscussion.body}</p><div className="post-footer"><span>RECORD ID / {selectedDiscussion.id}</span><span>ALL ENTRIES ARE FICTIONAL</span></div></article>
          {selectedDiscussion.image && <section className="attachment-section"><div className="attachment-heading"><span className="post-label">ATTACHED MATERIAL</span><span>01 FILE FOUND</span></div><figure className="attachment"><img src={selectedDiscussion.image} alt={`Attachment for ${selectedDiscussion.title}`} /><figcaption className="attachment-caption"><span className="attachment-filename">{selectedDiscussion.filename || 'attached_material'}</span><span>{selectedDiscussion.fileSize || '—'}</span></figcaption></figure></section>}
        </div>
        <section className="replies-section"><div className="replies-heading"><h2>responses</h2><span>{(selectedDiscussion.comments||[]).length} DISPLAYED</span></div><div className="reply-list">{(selectedDiscussion.comments||[]).map((comment,index)=><article className="reply" key={`${selectedDiscussion.id}-${index}`}><div className="reply-meta"><span>{comment.author}</span><span>{comment.time || 'RECENT'}</span></div><p>{comment.body}</p></article>)}</div>
          <form className="reply-form" onSubmit={addReply}><label>ADD A RESPONSE<input value={reply} onChange={e=>setReply(e.target.value)} placeholder="Write a response..." required maxLength={1200}/></label><button className="primary-button" type="submit">SUBMIT RESPONSE</button></form>
        </section>
        <div className="status-controls"><span>RECORD STATUS</span>{FILTERS.map(status=><button key={status} className={selectedDiscussion.status===status?'active-status':''} onClick={()=>updateStatus(status)}>{status}</button>)}</div>
        <footer className="board-footer"><span>END OF RECORD</span><span>ARCHIVE COPY / {selectedDiscussion.id}</span></footer>
      </section> : <>
        <div className="board-heading"><div><p className="eyebrow">DISCUSSION INDEX / 001</p><h1>archive index</h1><p className="board-description">A collection of records, observations and unresolved accounts.</p></div><span className="thread-count">{String(discussions.length).padStart(2,'0')} RECORDS</span></div>
        <div className="summary-strip">{FILTERS.map(status=><button key={status} className={`summary-item ${activeFilter===status?'summary-selected':''}`} onClick={()=>setActiveFilter(status)}><span>{status}</span><strong>{String(counts[status]||0).padStart(2,'0')}</strong></button>)}</div>
        <div className="board-toolbar"><label className="search-box"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search discussions..." value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search discussions"/></label><span className="sort-label">SORTED BY: RECENT ACTIVITY</span></div>
        <section className="archive-notice"><div className="notice-symbol">!</div><div className="notice-content"><span className="notice-label">ARCHIVE NOTICE / 004</span><p>Not every record has been verified. Some entries remain open because the available information is incomplete.</p></div><span className="notice-reference">REF. 04-A</span></section>
        <section className="thread-list" aria-label="Discussion threads">{loading ? <div className="empty-state"><p>CONNECTING TO ARCHIVE</p><span>Retrieving records from the local API…</span></div> : error ? <div className="empty-state"><p>ARCHIVE CONNECTION INTERRUPTED</p><span>{error}</span><button className="text-button" onClick={loadDiscussions}>RETRY CONNECTION</button></div> : visibleDiscussions.length ? visibleDiscussions.map(discussion=><button className="thread thread-button" key={discussion.id} onClick={()=>setSelectedDiscussion(discussion)}><span className="thread-id">{discussion.id}</span><span className="thread-content"><span className="thread-title-row"><span className="thread-title">{discussion.title}</span><span className={`thread-status status-${discussion.status}`}>{discussion.status}</span></span><span className="thread-preview">{discussion.preview}</span><span className="thread-meta"><span>{discussion.category}</span><span>{discussion.replies ?? discussion.comments?.length ?? 0} replies</span><span>{discussion.updated || 'Recently updated'}</span></span></span><span className="thread-arrow" aria-hidden="true">↗</span></button>) : <div className="empty-state"><p>NO MATCHING RECORDS</p><span>Try another search or select a different status.</span></div>}</section>
        <footer className="board-footer"><span>END OF CURRENT INDEX</span><span>ALL ENTRIES ARE FICTIONAL</span></footer>
      </>}
    </main>
    {showComposer && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowComposer(false)}}><form className="composer-modal" onSubmit={createDiscussion}><div className="modal-heading"><div><p className="eyebrow">ARCHIVE SUBMISSION / NEW</p><h2>file a record</h2></div><button type="button" className="modal-close" onClick={()=>setShowComposer(false)}>×</button></div><label>RECORD TITLE<input value={title} onChange={e=>setTitle(e.target.value)} required minLength={8} maxLength={140} placeholder="A concise description..."/></label><label>CATEGORY<select value={category} onChange={e=>setCategory(e.target.value)}><option>Observations</option><option>Audio</option><option>Documents</option><option>Images</option><option>Other</option></select></label><label>ALIAS<input value={author} onChange={e=>setAuthor(e.target.value)} maxLength={32}/></label><label>ORIGINAL ACCOUNT<textarea value={body} onChange={e=>setBody(e.target.value)} required minLength={20} maxLength={4000} rows={6} placeholder="Describe what was observed. Keep personal information out of submissions."/></label><p className="form-hint">Fictional submissions only. Do not include real names, addresses or identifying information.</p><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShowComposer(false)}>CANCEL</button><button className="primary-button" type="submit">ADD TO ARCHIVE</button></div></form></div>}
  </div>
}

function AnalyticsView({analytics, discussions}) {
  const total = analytics?.total ?? discussions.length
  const categories = analytics?.categories || []
  const statuses = analytics?.statuses || []
  const maxCategory = Math.max(1,...categories.map(item=>item.count))
  const maxStatus = Math.max(1,...statuses.map(item=>item.count))
  return <section className="analytics-page"><div className="board-heading"><div><p className="eyebrow">ARCHIVE INTELLIGENCE / 002</p><h1>activity overview</h1><p className="board-description">A descriptive view of activity across the fictional archive.</p></div><span className="thread-count">LIVE DATA / API</span></div>
    <div className="metric-grid"><Metric label="TOTAL RECORDS" value={total}/><Metric label="TOTAL RESPONSES" value={analytics?.totalReplies ?? discussions.reduce((n,d)=>n+(d.replies||d.comments?.length||0),0)}/><Metric label="UNRESOLVED" value={analytics?.unresolved ?? discussions.filter(d=>d.status==='unresolved').length}/><Metric label="CATEGORIES" value={categories.length || new Set(discussions.map(d=>d.category)).size}/></div>
    <div className="analytics-grid"><section className="analytics-panel"><div className="panel-heading"><span>RECORDS BY STATUS</span><span>01 / DISTRIBUTION</span></div>{(statuses.length?statuses:['active','new','unresolved','closed'].map(status=>({label:status,count:discussions.filter(d=>d.status===status).length}))).map(item=><div className="bar-row" key={item.label}><span>{item.label}</span><div className="bar-track"><div className="bar-fill" style={{width:`${item.count/maxStatus*100}%`}}/></div><strong>{item.count}</strong></div>)}</section>
    <section className="analytics-panel"><div className="panel-heading"><span>RECORDS BY CATEGORY</span><span>02 / DISTRIBUTION</span></div>{categories.length?categories.map(item=><div className="bar-row" key={item.label}><span>{item.label}</span><div className="bar-track"><div className="bar-fill" style={{width:`${item.count/maxCategory*100}%`}}/></div><strong>{item.count}</strong></div>):<p className="panel-empty">Category breakdown will appear when records are available.</p>}</section></div>
    <section className="analytics-panel insight-panel"><div className="panel-heading"><span>OBSERVATIONS</span><span>03 / SUMMARY</span></div><p>{total ? `${total} fictional records are currently indexed. ${analytics?.unresolved ?? 0} remain marked unresolved. These metrics describe activity in this demonstration dataset; they do not represent real-world reports.` : 'No records are available yet.'}</p><span className="data-note">DATA SOURCE: STATIC BOARD API · UPDATED ON REQUEST</span></section>
    <div className="analytics-footnote">These are descriptive statistics from the project database. No predictive or causal claims are made.</div>
  </section>
}
function Metric({label,value}) { return <div className="metric-card"><span>{label}</span><strong>{String(value).padStart(2,'0')}</strong><small>ARCHIVE COUNT</small></div> }
export default App
