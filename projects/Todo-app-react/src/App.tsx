import React, { useState, useMemo, useEffect, useRef } from "react";
import "./App.css";

// ===== Types =====
interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  createdAt: string;
}

interface ChatMessage {
  text: string;
  sender: "user" | "bot";
}

type Filter = "all" | "active" | "completed";

// ===== Knowledge Base for RAG =====
const KNOWLEDGE = [
  { keywords: ["hello","hi","hey","greet"], content: "Hello! I'm TaskMaster AI. I can help you manage tasks, give tips, and answer questions about this React todo app!" },
  { keywords: ["add","create","new","task"], content: "Type a task in the input, pick a category, and click Add or press Enter. Tasks save automatically to localStorage." },
  { keywords: ["edit","change","update"], content: "Click the pencil icon on any task, modify the text, and press Enter or click the checkmark to save." },
  { keywords: ["delete","remove","trash"], content: "Click the trash icon to delete a task. Use 'Clear Done' to remove all completed tasks at once." },
  { keywords: ["complete","done","finish","check"], content: "Click the circle checkbox to toggle completion. Completed tasks get a strikethrough effect." },
  { keywords: ["filter","category","sort"], content: "Use the filter tabs (All, Active, Completed) or category chips to show specific subsets of tasks." },
  { keywords: ["react","component","hook","useState"], content: "This app uses React with TypeScript, function components, useState/useMemo/useEffect hooks, and localStorage for persistence." },
  { keywords: ["feature","what","can","about","help"], content: "Features: Add/Edit/Delete, categories (Work/Personal/Study/Health), filters, localStorage persistence, glass morphism UI, keyboard shortcuts, and this AI chatbot!" },
  { keywords: ["tip","advice","productive"], content: "Productivity tips: 1) Write specific tasks. 2) Categorize everything. 3) Do the hardest task first. 4) Review completed tasks for motivation!" },
  { keywords: ["a2sv","project","built","developer"], content: "TaskMaster is an A2SV fellowship project demonstrating React, TypeScript, modern CSS, and client-side AI with RAG." },
  { keywords: ["save","storage","persist"], content: "Tasks persist in localStorage. They survive page refreshes and browser restarts — no server needed!" },
  { keywords: ["thank","thanks","great","cool"], content: "You're welcome! Happy to help with anything else." },
];

function getAIResponse(query: string, tasks: Task[]): string {
  const lower = query.toLowerCase();

  if (lower.includes("how many") || lower.includes("count") || lower.includes("status")) {
    const done = tasks.filter(t => t.completed).length;
    const active = tasks.length - done;
    return `You have ${tasks.length} task(s): ${active} active, ${done} completed.${
      tasks.length > 0 ? ` Categories: ${[...new Set(tasks.map(t => t.category))].join(", ")}.` : ""
    }`;
  }

  let best: typeof KNOWLEDGE[0] | null = null;
  let bestScore = 0;
  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) if (lower.includes(kw)) score++;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  if (best && bestScore > 0) return best.content;
  return "I can help with tasks, categories, filters, React concepts, and productivity tips. Try asking about one of those!";
}

// ===== Main App =====
export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { return JSON.parse(localStorage.getItem("taskmaster-tasks") || "[]"); }
    catch { return []; }
  });
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("general");
  const [filter, setFilter] = useState<Filter>("all");
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("taskmaster-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const uid = () => Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

  const addTask = () => {
    if (!input.trim()) return;
    setTasks(prev => [{ id: uid(), text: input.trim(), completed: false, category, createdAt: new Date().toISOString() }, ...prev]);
    setInput("");
  };

  const toggleTask = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  const clearDone = () => setTasks(prev => prev.filter(t => !t.completed));

  const saveEdit = (id: string) => {
    if (editText.trim()) setTasks(prev => prev.map(t => t.id === id ? { ...t, text: editText.trim() } : t));
    setEditId(null);
  };

  const filtered = useMemo(() => {
    if (filter === "active") return tasks.filter(t => !t.completed);
    if (filter === "completed") return tasks.filter(t => t.completed);
    return tasks;
  }, [tasks, filter]);

  const completedCount = tasks.filter(t => t.completed).length;

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { text: userMsg, sender: "user" }]);
    setChatInput("");
    setTimeout(() => {
      setChatMessages(prev => [...prev, { text: getAIResponse(userMsg, tasks), sender: "bot" }]);
    }, 500);
  };

  const openChat = () => {
    setChatOpen(true);
    if (chatMessages.length === 0) {
      setChatMessages([{ text: "Hi! I'm TaskMaster AI. Ask me about tasks, features, or productivity tips!", sender: "bot" }]);
    }
  };

  const categories = ["general", "work", "personal", "study", "health"];
  const catColors: Record<string, string> = {
    work: "#3b82f6", personal: "#ec4899", study: "#f59e0b", health: "#10b981", general: "#64748b"
  };

  return (
    <div className="app">
      <div className="bg-mesh" />

      {/* Navbar */}
      <nav className="glass-nav">
        <div className="nav-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="url(#g1)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#ef4444"/></linearGradient></defs>
            <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
          </svg>
          <span>TaskMaster</span>
        </div>
        <div className="nav-stats">
          <span className="badge-stat">{tasks.length} tasks</span>
          <span className="badge-stat badge-done">{completedCount} done</span>
        </div>
      </nav>

      <main className="main-content">
        {/* Hero */}
        <div className="hero">
          <h1>Master Your Tasks</h1>
          <p>A React + TypeScript task manager with AI assistant</p>
        </div>

        {/* Input */}
        <div className="glass-card input-section">
          <div className="input-row">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addTask()}
              placeholder="What do you need to do?"
            />
            <button className="btn-add" onClick={addTask}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add
            </button>
          </div>
          <div className="cat-row">
            {categories.map(c => (
              <button key={c} className={`cat-chip ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}
                style={category === c ? { borderColor: catColors[c], color: catColors[c], background: `${catColors[c]}18` } : {}}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="filter-row">
          {(["all", "active", "completed"] as Filter[]).map(f => (
            <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          {completedCount > 0 && (
            <button className="btn-clear" onClick={clearDone}>Clear Done</button>
          )}
        </div>

        {/* Tasks */}
        <div className="task-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <p>{filter === "all" ? "No tasks yet. Add one above!" : `No ${filter} tasks.`}</p>
            </div>
          ) : (
            filtered.map(task => (
              <div key={task.id} className={`task-item ${task.completed ? "done" : ""}`}>
                <div className={`chk ${task.completed ? "on" : ""}`} onClick={() => toggleTask(task.id)} />
                {editId === task.id ? (
                  <input className="edit-input" value={editText}
                    onChange={e => setEditText(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") saveEdit(task.id); if (e.key === "Escape") setEditId(null); }}
                    autoFocus />
                ) : (
                  <div className="task-info">
                    <span className="task-text">{task.text}</span>
                    <span className="cat-badge" style={{ color: catColors[task.category], borderColor: `${catColors[task.category]}44`, background: `${catColors[task.category]}15` }}>
                      {task.category}
                    </span>
                  </div>
                )}
                <div className="task-actions">
                  {editId === task.id ? (
                    <>
                      <button className="act-btn save" onClick={() => saveEdit(task.id)}>&#10003;</button>
                      <button className="act-btn cancel" onClick={() => setEditId(null)}>&#10005;</button>
                    </>
                  ) : (
                    <>
                      <button className="act-btn edit" onClick={() => { setEditId(task.id); setEditText(task.text); }}>&#9998;</button>
                      <button className="act-btn del" onClick={() => deleteTask(task.id)}>&#128465;</button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Chat FAB */}
      <button className="chat-fab" onClick={() => chatOpen ? setChatOpen(false) : openChat()}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
      </button>

      {/* Chat Window */}
      {chatOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <span>TaskMaster AI</span>
            <button onClick={() => setChatOpen(false)}>&times;</button>
          </div>
          <div className="chat-body">
            {chatMessages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.sender === "user" ? "msg-user" : "msg-bot"}`}>
                {m.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-footer">
            <input value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendChat()}
              placeholder="Ask me anything..." />
            <button onClick={sendChat}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
