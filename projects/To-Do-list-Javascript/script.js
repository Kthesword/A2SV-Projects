// ===== TaskFlow - Smart Task Manager =====

// --- State ---
let tasks = JSON.parse(localStorage.getItem('taskflow-tasks') || '[]');
let currentFilter = 'all';

// --- DOM ---
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const categorySelect = document.getElementById('categorySelect');
const prioritySelect = document.getElementById('prioritySelect');
const taskListEl = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const clearBtn = document.getElementById('clearCompleted');
const totalCountEl = document.getElementById('totalCount');
const doneCountEl = document.getElementById('doneCount');
const filterChips = document.querySelectorAll('.filter-chip');

// --- Task CRUD ---
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  const task = {
    id: generateId(),
    text,
    completed: false,
    category: categorySelect.value,
    priority: prioritySelect.value,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function startEdit(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const item = document.querySelector(`[data-id="${id}"]`);
  const content = item.querySelector('.task-content');
  const actions = item.querySelector('.task-actions');

  content.innerHTML = `<input type="text" class="task-edit-input" value="${task.text.replace(/"/g, '&quot;')}" />`;
  actions.innerHTML = `
    <button class="btn-edit" onclick="saveEdit('${id}')" title="Save">&#10003;</button>
    <button class="btn-delete" onclick="renderTasks()" title="Cancel">&#10005;</button>
  `;

  const inp = content.querySelector('input');
  inp.focus();
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveEdit(id);
    if (e.key === 'Escape') renderTasks();
  });
}

function saveEdit(id) {
  const item = document.querySelector(`[data-id="${id}"]`);
  const inp = item.querySelector('.task-edit-input');
  const newText = inp.value.trim();
  if (!newText) return;

  const task = tasks.find(t => t.id === id);
  if (task) {
    task.text = newText;
    saveTasks();
    renderTasks();
  }
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
}

function saveTasks() {
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

// --- Filtering ---
function getFilteredTasks() {
  return tasks.filter(t => {
    if (currentFilter === 'all') return true;
    if (currentFilter === 'active') return !t.completed;
    if (currentFilter === 'completed') return t.completed;
    if (currentFilter === 'high') return t.priority === 'high';
    if (['work', 'personal', 'study', 'health', 'general'].includes(currentFilter))
      return t.category === currentFilter;
    return true;
  });
}

// --- Render ---
function renderTasks() {
  const filtered = getFilteredTasks();
  const completedCount = tasks.filter(t => t.completed).length;

  totalCountEl.textContent = `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;
  doneCountEl.textContent = `${completedCount} done`;

  clearBtn.style.display = completedCount > 0 ? 'flex' : 'none';

  if (filtered.length === 0) {
    taskListEl.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  taskListEl.innerHTML = filtered.map(task => `
    <div class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}" data-id="${task.id}">
      <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask('${task.id}')"></div>
      <div class="task-content">
        <div class="task-text">${escapeHTML(task.text)}</div>
        <div class="task-meta">
          <span class="task-badge badge-${task.category}">${task.category}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-edit" onclick="startEdit('${task.id}')" title="Edit">&#9998;</button>
        <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Delete">&#128465;</button>
      </div>
    </div>
  `).join('');
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// --- Event Listeners ---
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
clearBtn.addEventListener('click', clearCompleted);

filterChips.forEach(chip => {
  chip.addEventListener('click', () => {
    filterChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    currentFilter = chip.dataset.filter;
    renderTasks();
  });
});

// ===== AI Chatbot (RAG) =====
const KNOWLEDGE = [
  { keywords: ['hello', 'hi', 'hey', 'greet', 'morning', 'afternoon'], content: "Hello! I'm TaskFlow AI, your productivity assistant. I can help you manage tasks, give tips on productivity, and answer questions about this app. What can I help you with?" },
  { keywords: ['add', 'create', 'new', 'task', 'todo'], content: "To add a task: type it in the input field at the top, choose a category and priority, then click 'Add' or press Enter. Tasks are saved automatically to your browser's local storage." },
  { keywords: ['edit', 'change', 'update', 'modify', 'rename'], content: "To edit a task, click the pencil icon next to it. You can then type a new name and press Enter or click the checkmark to save." },
  { keywords: ['delete', 'remove', 'trash'], content: "Click the trash icon on any task to delete it. You can also use 'Clear Completed' to remove all finished tasks at once." },
  { keywords: ['complete', 'done', 'finish', 'check', 'toggle'], content: "Click the circle checkbox on the left of any task to mark it as complete. Click it again to unmark it. Completed tasks get a strikethrough style." },
  { keywords: ['filter', 'sort', 'find', 'search', 'category'], content: "Use the filter chips below the input area to filter tasks. You can filter by status (All, Active, Completed), by priority (High), or by category (Work, Study). Try them out!" },
  { keywords: ['priority', 'important', 'urgent', 'high', 'low'], content: "Each task has a priority level: High (red border), Medium (yellow), or Low (green). Set the priority when creating a task using the dropdown. High-priority tasks have a colored left border to stand out." },
  { keywords: ['save', 'storage', 'persist', 'remember', 'data'], content: "All your tasks are automatically saved to your browser's localStorage. They persist even if you close the browser. No account or internet needed!" },
  { keywords: ['feature', 'what', 'can', 'do', 'about', 'app', 'help'], content: "TaskFlow features: Add/Edit/Delete tasks, Categories (Work, Personal, Study, Health, General), Priority levels (High, Medium, Low), Filtering, Local storage persistence, Glass morphism UI, and this AI assistant!" },
  { keywords: ['tip', 'advice', 'productive', 'productivity', 'better', 'improve'], content: "Productivity tips: 1) Break big tasks into smaller ones. 2) Use the priority system — do High tasks first. 3) Review and clear completed tasks regularly. 4) Try the 2-minute rule: if it takes less than 2 minutes, do it now!" },
  { keywords: ['keyboard', 'shortcut', 'enter', 'key'], content: "Keyboard shortcuts: Press Enter to add a task when the input is focused. While editing, press Enter to save or Escape to cancel." },
  { keywords: ['a2sv', 'project', 'who', 'made', 'built', 'developer'], content: "TaskFlow was built as an A2SV (Africa to Silicon Valley) fellowship project. It demonstrates vanilla JavaScript, DOM manipulation, localStorage, and modern CSS techniques including glass morphism." },
  { keywords: ['thank', 'thanks', 'great', 'awesome', 'cool', 'nice'], content: "You're welcome! Happy to help. If you have more questions about TaskFlow or productivity tips, just ask!" },
  { keywords: ['clear', 'reset', 'all'], content: "To clear completed tasks, click the 'Clear Completed' button at the bottom. This removes all tasks you've marked as done. Active tasks remain untouched." },
];

const SUGGESTED = [
  "What can you do?",
  "How do I add a task?",
  "Give me productivity tips",
  "What features does this app have?"
];

const chatToggle = document.getElementById('chatToggle');
const chatWindow = document.getElementById('chatWindow');
const chatClose = document.getElementById('chatClose');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const chatSuggested = document.getElementById('chatSuggested');

let chatOpen = false;

function toggleChat() {
  chatOpen = !chatOpen;
  chatWindow.style.display = chatOpen ? 'flex' : 'none';
  chatToggle.classList.toggle('pulse-btn', !chatOpen);
  if (chatOpen && chatMessages.children.length === 0) {
    addBotMessage("Hi there! I'm TaskFlow AI. I can help you manage your tasks and answer questions about this app. Try asking me something!");
    showSuggestions();
  }
}

function showSuggestions() {
  chatSuggested.innerHTML = SUGGESTED.map(q =>
    `<button class="suggested-btn" onclick="askSuggestion(this, '${q.replace(/'/g, "\\'")}')">${q}</button>`
  ).join('');
}

function askSuggestion(btn, text) {
  chatSuggested.innerHTML = '';
  chatInput.value = text;
  sendChat();
}

function addBotMessage(text) {
  const div = document.createElement('div');
  div.className = 'chat-bubble bubble-ai';
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addUserMessage(text) {
  const div = document.createElement('div');
  div.className = 'chat-bubble bubble-user';
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'typing-indicator';
  div.id = 'typingIndicator';
  div.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function getResponse(query) {
  const lower = query.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  // Dynamic responses based on current tasks
  if (lower.includes('how many') || lower.includes('count') || lower.includes('status')) {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const active = total - done;
    return `You have ${total} total task${total !== 1 ? 's' : ''}: ${active} active and ${done} completed.${
      tasks.filter(t => t.priority === 'high' && !t.completed).length > 0
        ? ` You have ${tasks.filter(t => t.priority === 'high' && !t.completed).length} high-priority task(s) pending!`
        : ''
    }`;
  }

  if (bestScore > 0 && bestMatch) return bestMatch.content;

  return "I'm not sure about that. I can help with: adding/editing/deleting tasks, using filters and categories, priority levels, keyboard shortcuts, and productivity tips. Try asking about one of these!";
}

function sendChat() {
  const text = chatInput.value.trim();
  if (!text) return;

  addUserMessage(text);
  chatInput.value = '';
  chatSuggested.innerHTML = '';

  showTyping();
  setTimeout(() => {
    hideTyping();
    addBotMessage(getResponse(text));
  }, 600 + Math.random() * 600);
}

chatToggle.addEventListener('click', toggleChat);
chatClose.addEventListener('click', toggleChat);
chatSend.addEventListener('click', sendChat);
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

// --- Init ---
renderTasks();
