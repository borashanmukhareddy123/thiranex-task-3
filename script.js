const STORAGE_KEY = 'todoApp.tasks';
const todoForm = document.getElementById('todo-form');
const newTaskInput = document.getElementById('new-task');
const todoList = document.getElementById('todo-list');
const remainingCount = document.getElementById('remaining-count');
const filters = document.querySelector('.filters');
const clearCompletedButton = document.getElementById('clear-completed');

const state = {
  tasks: [],
  filter: 'all',
};

function loadTasks() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      state.tasks = parsed.map(task => ({
        id: task.id,
        text: String(task.text),
        completed: Boolean(task.completed),
      }));
    }
  } catch (error) {
    console.warn('Unable to parse stored tasks:', error);
    state.tasks = [];
  }
}

function persistTasks() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `todo-item${task.completed ? ' completed' : ''}`;
  li.dataset.id = task.id;

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.dataset.action = 'toggle';
  checkbox.setAttribute('aria-label', 'Mark task complete');

  const textInput = document.createElement('input');
  textInput.type = 'text';
  textInput.value = task.text;
  textInput.className = 'task-text';
  textInput.readOnly = true;
  textInput.dataset.action = 'edit';
  textInput.setAttribute('aria-label', 'Task description');

  label.append(checkbox, textInput);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.textContent = '✕';
  deleteButton.dataset.action = 'delete';
  deleteButton.setAttribute('aria-label', 'Delete task');

  li.append(label, deleteButton);
  return li;
}

function getFilteredTasks() {
  if (state.filter === 'active') {
    return state.tasks.filter(task => !task.completed);
  }
  if (state.filter === 'completed') {
    return state.tasks.filter(task => task.completed);
  }
  return state.tasks;
}

function updateRemainingCount() {
  const activeCount = state.tasks.filter(task => !task.completed).length;
  remainingCount.textContent = activeCount;
}

function updateFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === state.filter);
  });
}

function renderTasks() {
  todoList.innerHTML = '';
  const tasks = getFilteredTasks();
  if (tasks.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'todo-item';
    emptyItem.textContent = 'No tasks found. Add a new task to get started.';
    todoList.append(emptyItem);
    return;
  }
  tasks.forEach(task => {
    todoList.appendChild(createTaskElement(task));
  });
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  state.tasks.unshift({
    id: Date.now().toString(),
    text: trimmed,
    completed: false,
  });
  persistTasks();
  renderTasks();
  updateRemainingCount();
}

function removeTask(id) {
  state.tasks = state.tasks.filter(task => task.id !== id);
  persistTasks();
  renderTasks();
  updateRemainingCount();
}

function toggleTaskCompleted(id) {
  state.tasks = state.tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  persistTasks();
  renderTasks();
  updateRemainingCount();
}

function updateTaskText(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    removeTask(id);
    return;
  }
  state.tasks = state.tasks.map(task =>
    task.id === id ? { ...task, text: trimmed } : task
  );
  persistTasks();
  renderTasks();
}

function clearCompletedTasks() {
  state.tasks = state.tasks.filter(task => !task.completed);
  persistTasks();
  renderTasks();
  updateRemainingCount();
}

function changeFilter(newFilter) {
  state.filter = newFilter;
  updateFilterButtons();
  renderTasks();
}

todoForm.addEventListener('submit', event => {
  event.preventDefault();
  addTask(newTaskInput.value);
  newTaskInput.value = '';
  newTaskInput.focus();
});

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  changeFilter(button.dataset.filter);
});

todoList.addEventListener('click', event => {
  const action = event.target.dataset.action;
  const listItem = event.target.closest('.todo-item');
  if (!listItem || !action) return;
  const taskId = listItem.dataset.id;

  if (action === 'delete') {
    removeTask(taskId);
  }
  if (action === 'toggle') {
    toggleTaskCompleted(taskId);
  }
});

todoList.addEventListener('dblclick', event => {
  const input = event.target.closest('.task-text');
  if (!input) return;
  input.readOnly = false;
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
});

todoList.addEventListener('keydown', event => {
  if (event.target.dataset.action !== 'edit') return;
  if (event.key === 'Enter') {
    event.target.blur();
  }
});

todoList.addEventListener('focusout', event => {
  if (event.target.dataset.action !== 'edit') return;
  const listItem = event.target.closest('.todo-item');
  if (!listItem) return;
  event.target.readOnly = true;
  updateTaskText(listItem.dataset.id, event.target.value);
});

clearCompletedButton.addEventListener('click', clearCompletedTasks);

window.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  updateFilterButtons();
  renderTasks();
  updateRemainingCount();
});
