import { useState, useRef, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TextField } from '@mui/material';
import './App.css';

/* ===== Yup Schema ===== */
const yupSchema = yup.object().shape({
  name: yup.string().required('Name is required').min(2, 'At least 2 characters'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  subject: yup.string().required('Please select a subject'),
  message: yup.string().required('Message is required').min(10, 'At least 10 characters'),
});
type YupData = yup.InferType<typeof yupSchema>;

/* ===== Zod-like manual validation ===== */
interface ZodData { name: string; email: string; subject: string; message: string; }
interface ZodErrors { name?: string; email?: string; subject?: string; message?: string; }

function validateZod(d: ZodData): ZodErrors {
  const e: ZodErrors = {};
  if (!d.name || d.name.length < 2) e.name = 'Name must be at least 2 characters';
  if (!d.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = 'Valid email is required';
  if (!d.subject) e.subject = 'Please select a subject';
  if (!d.message || d.message.length < 10) e.message = 'Message must be at least 10 characters';
  return e;
}

/* ===== Chat Types ===== */
interface ChatMsg { from: 'bot' | 'user'; text: string; }

interface KnowledgeItem { keywords: string[]; content: string; }

const KNOWLEDGE: KnowledgeItem[] = [
  { keywords: ['hello', 'hi', 'hey', 'greet'], content: 'Hello! 👋 I\'m the ConnectHub assistant. I can help you with our contact form, explain validation options, or answer questions about how to reach us.' },
  { keywords: ['yup', 'validation', 'schema'], content: 'Yup is a schema-based validation library. It lets you define rules declaratively — like required(), email(), min(). Our Yup form validates name (2+ chars), email format, subject selection, and message (10+ chars).' },
  { keywords: ['zod', 'type', 'typescript', 'infer'], content: 'Zod is a TypeScript-first validation library with automatic type inference. In our Zod mode, we use manual validation that mirrors Zod\'s approach — checking each field with custom rules and returning typed error objects.' },
  { keywords: ['form', 'contact', 'field', 'input'], content: 'Our contact form has 4 fields: Name, Email, Subject (dropdown), and Message. You can switch between Yup and Zod validation modes using the tabs above the form. All fields are required.' },
  { keywords: ['subject', 'topic', 'option'], content: 'Available subjects: General Inquiry, Technical Support, Feedback, Partnership, and Bug Report. Choose the one that best describes your message.' },
  { keywords: ['react', 'hook', 'library'], content: 'This form is built with React + TypeScript using react-hook-form for form state management. The Yup mode uses @hookform/resolvers/yup for integration. MUI TextField components provide the styled inputs.' },
  { keywords: ['glass', 'design', 'ui', 'style', 'theme'], content: 'The UI uses glass morphism design — translucent panels with backdrop-filter blur, subtle borders, and gradient accents in cyan (#06b6d4) and purple (#8b5cf6). The dark theme creates a modern, professional look.' },
  { keywords: ['submit', 'send', 'work'], content: 'When you submit the form, it validates all fields first. If valid, it logs the data and shows a success message. In a real app, this would send the data to a backend API endpoint.' },
  { keywords: ['error', 'invalid', 'wrong', 'fail'], content: 'Validation errors appear below each field in real-time. Common issues: name too short, invalid email format, no subject selected, or message under 10 characters. Fix the highlighted fields and resubmit.' },
  { keywords: ['a2sv', 'project', 'africa'], content: 'This is an A2SV (Africa to Silicon Valley) project — a contact form demonstrating React, TypeScript, form validation libraries, and modern UI design patterns. A2SV trains African students in software engineering.' },
  { keywords: ['help', 'support', 'assist'], content: 'I can help with: using the contact form, understanding Yup vs Zod validation, the UI design approach, or the tech stack. Just ask your question!' },
  { keywords: ['mui', 'material', 'component'], content: 'We use Material UI (MUI) TextField components, customized with CSS to match our glass morphism dark theme. MUI provides accessible, well-tested form inputs out of the box.' },
];

const SUGGESTED = [
  'How does Yup validation work?',
  'What subjects can I choose?',
  'Tell me about this project',
  'What tech stack is used?',
];

function getAIResponse(input: string): string {
  const q = input.toLowerCase();
  for (const item of KNOWLEDGE) {
    if (item.keywords.some(k => q.includes(k))) return item.content;
  }
  return "I'm not sure about that. Try asking about the contact form, Yup/Zod validation, the design, or the A2SV project!";
}

/* ===== App Component ===== */
export default function App() {
  const [mode, setMode] = useState<'yup' | 'zod'>('yup');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsgs, setChatMsgs] = useState<ChatMsg[]>([
    { from: 'bot', text: 'Hi! 👋 I\'m the ConnectHub assistant. Ask me anything about this contact form or the tech behind it!' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatRef.current?.scrollTo(0, chatRef.current.scrollHeight); }, [chatMsgs]);

  const sendChat = () => {
    const q = chatInput.trim();
    if (!q) return;
    setChatMsgs(p => [...p, { from: 'user', text: q }]);
    setChatInput('');
    setTimeout(() => {
      setChatMsgs(p => [...p, { from: 'bot', text: getAIResponse(q) }]);
    }, 500);
  };

  return (
    <div className="app-container">
      <div className="bg-aurora" />

      {/* Nav */}
      <nav className="glass-nav">
        <div className="nav-logo">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="url(#ng)" strokeWidth="2" strokeLinecap="round">
            <defs><linearGradient id="ng" x1="0" y1="0" x2="24" y2="24"><stop offset="0%" stopColor="#06b6d4"/><stop offset="100%" stopColor="#8b5cf6"/></linearGradient></defs>
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          ConnectHub
        </div>
        <div className="nav-links">
          <button className={`nav-link ${mode === 'yup' ? 'active' : ''}`} onClick={() => setMode('yup')}>Yup</button>
          <button className={`nav-link ${mode === 'zod' ? 'active' : ''}`} onClick={() => setMode('zod')}>Zod</button>
        </div>
      </nav>

      <main className="main-content">
        <div className="hero">
          <h1>Get in Touch</h1>
          <p>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>

        <div className="glass-card">
          <div className="tab-row">
            <button className={`tab-btn ${mode === 'yup' ? 'active' : ''}`} onClick={() => setMode('yup')}>
              ✦ Yup Validation
            </button>
            <button className={`tab-btn ${mode === 'zod' ? 'active' : ''}`} onClick={() => setMode('zod')}>
              ✦ Zod Validation
            </button>
          </div>

          {mode === 'yup' ? <YupForm /> : <ZodForm />}
        </div>
      </main>

      {/* Chat FAB */}
      <button className="chat-fab" onClick={() => setChatOpen(!chatOpen)} aria-label="Toggle chat">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {chatOpen
            ? <path d="M18 6L6 18M6 6l12 12"/>
            : <><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></>
          }
        </svg>
      </button>

      {/* Chat Window */}
      {chatOpen && (
        <div className="chat-window">
          <div className="chat-head">
            <span>💬 ConnectHub AI</span>
            <button onClick={() => setChatOpen(false)}>×</button>
          </div>
          <div className="chat-body" ref={chatRef}>
            {chatMsgs.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from === 'bot' ? 'msg-bot' : 'msg-user'}`}>{m.text}</div>
            ))}
            {chatMsgs.length === 1 && (
              <div className="suggested-q">
                {SUGGESTED.map((s, i) => (
                  <button key={i} onClick={() => { setChatInput(s); setTimeout(() => { setChatMsgs(p => [...p, { from: 'user', text: s }]); setTimeout(() => setChatMsgs(p => [...p, { from: 'bot', text: getAIResponse(s) }]), 500); }, 50); }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="chat-foot">
            <input
              value={chatInput} onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendChat()}
              placeholder="Ask about the form..."
            />
            <button onClick={sendChat}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== Yup Form ===== */
function YupForm() {
  const { register, handleSubmit, formState: { errors, isSubmitSuccessful }, reset } = useForm<YupData>({
    resolver: yupResolver(yupSchema),
  });

  const onSubmit = (data: YupData) => {
    console.log('Yup form data:', data);
    setTimeout(() => reset(), 3000);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="form-title"><span className="dot" /> Contact Form — Yup</div>

      <TextField label="Full Name" fullWidth margin="dense" size="small"
        {...register('name')} error={!!errors.name} helperText={errors.name?.message} />

      <TextField label="Email Address" type="email" fullWidth margin="dense" size="small"
        {...register('email')} error={!!errors.email} helperText={errors.email?.message} />

      <select className="subject-select" {...register('subject')} defaultValue="">
        <option value="" disabled>Select a subject...</option>
        <option value="general">General Inquiry</option>
        <option value="support">Technical Support</option>
        <option value="feedback">Feedback</option>
        <option value="partnership">Partnership</option>
        <option value="bug">Bug Report</option>
      </select>
      {errors.subject && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '-4px 0 8px 14px' }}>{errors.subject.message}</p>}

      <TextField label="Your Message" multiline rows={4} fullWidth margin="dense" size="small"
        {...register('message')} error={!!errors.message} helperText={errors.message?.message} />

      <button type="submit" className="submit-btn">Send Message</button>

      {isSubmitSuccessful && <div className="success-msg">✓ Message sent successfully! We'll get back to you soon.</div>}
    </form>
  );
}

/* ===== Zod Form (manual validation) ===== */
function ZodForm() {
  const [form, setForm] = useState<ZodData>({ name: '', email: '', subject: '', message: '' });
  const [errs, setErrs] = useState<ZodErrors>({});
  const [success, setSuccess] = useState(false);

  const hasErrors = useMemo(() => Object.keys(errs).length > 0, [errs]);

  const change = (field: keyof ZodData, val: string) => {
    setForm(p => ({ ...p, [field]: val }));
    if (errs[field]) setErrs(p => { const n = { ...p }; delete n[field]; return n; });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = validateZod(form);
    if (Object.keys(v).length) { setErrs(v); return; }
    console.log('Zod form data:', form);
    setSuccess(true);
    setTimeout(() => { setForm({ name: '', email: '', subject: '', message: '' }); setSuccess(false); }, 3000);
  };

  return (
    <form onSubmit={submit}>
      <div className="form-title"><span className="dot" /> Contact Form — Zod</div>

      <TextField label="Full Name" fullWidth margin="dense" size="small"
        value={form.name} onChange={e => change('name', e.target.value)}
        error={!!errs.name} helperText={errs.name} />

      <TextField label="Email Address" type="email" fullWidth margin="dense" size="small"
        value={form.email} onChange={e => change('email', e.target.value)}
        error={!!errs.email} helperText={errs.email} />

      <select className="subject-select" value={form.subject} onChange={e => change('subject', e.target.value)}>
        <option value="" disabled>Select a subject...</option>
        <option value="general">General Inquiry</option>
        <option value="support">Technical Support</option>
        <option value="feedback">Feedback</option>
        <option value="partnership">Partnership</option>
        <option value="bug">Bug Report</option>
      </select>
      {errs.subject && <p style={{ color: '#ef4444', fontSize: '0.75rem', margin: '-4px 0 8px 14px' }}>{errs.subject}</p>}

      <TextField label="Your Message" multiline rows={4} fullWidth margin="dense" size="small"
        value={form.message} onChange={e => change('message', e.target.value)}
        error={!!errs.message} helperText={errs.message} />

      <button type="submit" className="submit-btn">Send Message</button>

      {success && <div className="success-msg">✓ Message sent successfully! We'll get back to you soon.</div>}
    </form>
  );
}
