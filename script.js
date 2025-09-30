// ===============================
// DOM Elements
// ===============================
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const template = document.getElementById('taskTemplate');
const toggleAllCheckbox = document.getElementById('toggle-all');
const toggleAllIcon = document.getElementById('toggleAllIcon');
const filters = document.querySelectorAll('.footer .filters a');
const todoCount = document.querySelector('.todo-count strong');
const clearCompletedButton = document.getElementById('clearCompletedButton');

// ===============================
// State
// ===============================
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // "all", "active", "completed"

// ===============================
// Helper Functions
// ===============================
const saveTasks = () => localStorage.setItem('tasks', JSON.stringify(tasks));

const updateUI = () => {
  saveTasks();
  renderTasks();
};

const getFilteredTasks = () => {
  if (currentFilter === 'active') return tasks.filter(t => !t.done);
  if (currentFilter === 'completed') return tasks.filter(t => t.done);
  return tasks;
};

const updateToggleAllState = () => {
  toggleAllCheckbox.checked = tasks.length > 0 && tasks.every(t => t.done);
  toggleAllCheckbox.disabled = tasks.length === 0;

  toggleAllIcon.className = toggleAllCheckbox.checked
    ? "bi bi-arrow-down-circle-fill fs-4"
    : "bi bi-arrow-down-circle fs-4";
};

// ===============================
// Render
// ===============================
function renderTasks() {
  list.innerHTML = '';

  const filteredTasks = getFilteredTasks();

  filteredTasks.forEach(task => {
    const clone = template.content.cloneNode(true);
    const li = clone.querySelector('.taskItem');
    const checkbox = li.querySelector('.task-checkbox');
    const text = li.querySelector('.task-text');
    const deleteBtn = li.querySelector('.delete-button');
    const icon = li.querySelector('.task-icon');
    const label = li.querySelector('.task-label');

    li.dataset.id = task.id;
    text.textContent = task.text;
    checkbox.checked = task.done;
    li.classList.toggle('completed', task.done);

    icon.className = task.done
      ? "bi bi-check-circle-fill fs-4 task-icon"
      : "bi bi-circle fs-4 task-icon";

    label.addEventListener('click', () => {
      checkbox.checked = !checkbox.checked;
      const taskToUpdate = tasks.find(t => t.id === task.id);
      if (taskToUpdate) {
        taskToUpdate.done = checkbox.checked;
        updateUI();
      }
    });

    deleteBtn.addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      updateUI();
    });

    list.appendChild(clone);
  });

  todoCount.textContent = tasks.filter(t => !t.done).length;
  updateToggleAllState();
}

// ===============================
// Actions
// ===============================
function addTask() {
  const textValue = input.value.trim();
  if (!textValue) return;

  tasks.push({ id: Date.now(), text: textValue, done: false });
  input.value = '';
  updateUI();
}

// ===============================
// Event Listeners
// ===============================
input.addEventListener('keypress', e => {
  if (e.key === 'Enter') addTask();
});

toggleAllCheckbox.addEventListener('change', () => {
  const allDone = toggleAllCheckbox.checked;
  tasks = tasks.map(t => ({ ...t, done: allDone }));
  updateUI();
});

filters.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    filters.forEach(f => f.classList.remove('selected'));
    link.classList.add('selected');

    const hash = link.getAttribute('href');
    currentFilter =
      hash === '#/active' ? 'active' :
      hash === '#/completed' ? 'completed' : 'all';

    renderTasks();
  });
});

clearCompletedButton.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  updateUI();
});

renderTasks();
