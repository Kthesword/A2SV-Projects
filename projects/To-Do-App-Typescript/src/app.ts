// ===== TaskPro - TypeScript Todo App =====

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

type FilterType = 'all' | 'active' | 'done';

// --- State ---
let tasks: Task[] = JSON.parse(localStorage.getItem('taskpro-tasks') || '[]');
let filter: FilterType = 'all';

// --- DOM ---
const taskInput = document.getElementById('taskInput') as HTMLInputElement;
const addBtn = document.getElementById('addBtn') as HTMLButtonElement;
const taskList = document.getElementById('taskList') as HTMLUListElement;
const emptyEl = document.getElementById('empty') as HTMLDivElement;
const navBadge = document.getElementById('navBadge') as HTMLSpanElement;
const filters = document.querySelectorAll<HTMLButtonElement>('.filter');

// --- Helpers ---
function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

function esc(s: string): string {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

function save(): void {
  localStorage.setItem('taskpro-tasks', JSON.stringify(tasks));
}

// --- CRUD ---
function addTask(): void {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: uid(), text, completed: false, createdAt: new Date().toISOString() });
  taskInput.value = '';
  save();
  render();
}

function toggleTask(id: string): void {
  const t = tasks.find(t => t.id === id);
  if (t) { t.completed = !t.completed; save(); render(); }
}

function deleteTask(id: string): void {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function startEdit(id: string): void {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const li = document.querySelector(`[data-id="${id}"]`) as HTMLLIElement;
  const label = li.querySelector('.task-label') as HTMLSpanElement;
  const btns = li.querySelector('.task-btns') as HTMLDivElement;

  label.outerHTML = `<input class="task-edit" value="${esc(t.text)}" />`;
  btns.innerHTML = `<button class="edit-btn" title="Save">&#10003;</button><button class="del-btn" title="Cancel">&#10005;</button>`;

  const inp = li.querySelector('.task-edit') as HTMLInputElement;
  inp.focus();
  inp.selectionStart = inp.selectionEnd = inp.value.length;

  const saveEdit = () => {
    const v = inp.value.trim();
    if (v) { t.text = v; save(); }
    render();
  };

  inp.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') render();
  });

  btns.children[0].addEventListener('click', saveEdit);
  btns.children[1].addEventListener('click', () => render());
}

// --- Filter ---
function filtered(): Task[] {
  if (filter === 'active') return tasks.filter(t => !t.completed);
  if (filter === 'done') return tasks.filter(t => t.completed);
  return tasks;
}

// --- Render ---
function render(): void {
  const list = filtered();
  navBadge.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;

  if (list.length === 0) {
    taskList.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  taskList.innerHTML = list.map(t => `
    <li class="task-item ${t.completed ? 'done' : ''}" data-id="${t.id}">
      <div class="chk ${t.completed ? 'on' : ''}"></div>
      <span class="task-label">${esc(t.text)}</span>
      <div class="task-btns">
        <button class="edit-btn" title="Edit">&#9998;</button>
        <button class="del-btn" title="Delete">&#128465;</button>
      </div>
    </li>
  `).join('');

  // Attach events
  taskList.querySelectorAll('.task-item').forEach(li => {
    const id = (li as HTMLLIElement).dataset.id!;
    li.querySelector('.chk')!.addEventListener('click', () => toggleTask(id));
    li.querySelector('.edit-btn')!.addEventListener('click', () => startEdit(id));
    li.querySelector('.del-btn')!.addEventListener('click', () => deleteTask(id));
  });
}

// --- Events ---
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e: KeyboardEvent) => { if (e.key === 'Enter') addTask(); });

filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.f as FilterType;
    render();
  });
});

// ===== AI Chatbot =====
interface KnowledgeItem { keywords: string[]; content: string; }

const KB: KnowledgeItem[] = [
  { keywords: ['hello','hi','hey','greet'], content: "Hey! I'm TaskPro AI. I can help you with task management tips and answer questions about this TypeScript todo app." },
  { keywords: ['add','create','new','task'], content: "Type your task in the input field and press Enter or click the + button. Tasks are saved automatically to localStorage." },
  { keywords: ['edit','change','update'], content: "Click the pencil icon on any task to edit it. Press Enter to save or Escape to cancel." },
  { keywords: ['delete','remove'], content: "Click the trash icon to remove a task. It's deleted permanently." },
  { keywords: ['complete','done','finish','check'], content: "Click the circle on the left to toggle a task's completion status." },
  { keywords: ['filter','show','active'], content: "Use the filter buttons (All, Active, Done) to show different sets of tasks." },
  { keywords: ['typescript','ts','type','why'], content: "This app is built with TypeScript for type safety. Interfaces like Task and FilterType catch bugs at compile time. The source is in src/app.ts." },
  { keywords: ['feature','what','can','about','help'], content: "TaskPro features: Add/Edit/Delete tasks, completion toggling, filtering (All/Active/Done), localStorage persistence, glass morphism UI, TypeScript type safety, and this AI assistant!" },
  { keywords: ['tip','advice','productive'], content: "Tips: 1) Write specific, actionable tasks. 2) Break big goals into small steps. 3) Review your done list for motivation. 4) Use the Active filter to focus." },
  { keywords: ['a2sv','project','built'], content: "TaskPro is an A2SV fellowship project demonstrating TypeScript, DOM manipulation, and modern CSS with glass morphism." },
  { keywords: ['save','storage','persist'], content: "All tasks persist in your browser's localStorage. No server or account needed!" },
  { keywords: ['thank','thanks','great','cool'], content: "You're welcome! Let me know if you have more questions." },
];

function getReply(q: string): string {
  const low = q.toLowerCase();

  if (low.includes('how many') || low.includes('count') || low.includes('status')) {
    const done = tasks.filter(t => t.completed).length;
    return `You have ${tasks.length} task(s): ${tasks.length - done} active, ${done} completed.`;
  }

  let best: KnowledgeItem | null = null, bestScore = 0;
  for (const item of KB) {
    let score = 0;
    for (const kw of item.keywords) if (low.includes(kw)) score++;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  if (best && bestScore > 0) return best.content;
  return "I can help with adding/editing/deleting tasks, filters, TypeScript info, and productivity tips. Try asking about one of those!";
}

// Chat DOM
const chatBtn = document.getElementById('chatBtn') as HTMLButtonElement;
const chatBox = document.getElementById('chatBox') as HTMLDivElement;
const chatX = document.getElementById('chatX') as HTMLButtonElement;
const chatLog = document.getElementById('chatLog') as HTMLDivElement;
const chatIn = document.getElementById('chatIn') as HTMLInputElement;
const chatGo = document.getElementById('chatGo') as HTMLButtonElement;
let chatVis = false;

function toggleChat(): void {
  chatVis = !chatVis;
  chatBox.style.display = chatVis ? 'flex' : 'none';
  if (chatVis && chatLog.children.length === 0) {
    addMsg("Hi! I'm TaskPro AI. Ask me anything about this app or task management!", 'bot');
  }
}

function addMsg(text: string, who: 'bot' | 'user'): void {
  const d = document.createElement('div');
  d.className = `msg msg-${who}`;
  d.textContent = text;
  chatLog.appendChild(d);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function sendMsg(): void {
  const t = chatIn.value.trim();
  if (!t) return;
  addMsg(t, 'user');
  chatIn.value = '';
  setTimeout(() => addMsg(getReply(t), 'bot'), 400 + Math.random() * 400);
}

chatBtn.addEventListener('click', toggleChat);
chatX.addEventListener('click', toggleChat);
chatGo.addEventListener('click', sendMsg);
chatIn.addEventListener('keydown', (e: KeyboardEvent) => { if (e.key === 'Enter') sendMsg(); });

// --- Init ---
render();
