// =========================================
// 1. STATE & DOM ELEMENTS
// =========================================
let todos = JSON.parse(localStorage.getItem('godTodos')) || [];
let username = localStorage.getItem('taskAppUsername') || '';

const list = document.getElementById('todo-list');
const progressBar = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const emptyState = document.getElementById('empty-state');
const welcomeScreen = document.getElementById('welcome-screen');
const mainApp = document.getElementById('main-app');
const inputTask = document.getElementById('input-task');
const inputName = document.getElementById('username-input');

// =========================================
// 2. INITIALIZATION
// =========================================
function init() {
    if (username) {
        showMainApp();
    } else {
        mainApp.style.display = 'none';
        welcomeScreen.style.display = 'flex';
        welcomeScreen.classList.remove('fade-out');
    }

    // Load Theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        const themeIcon = document.querySelector('.theme-toggle i');
        if (themeIcon) themeIcon.classList.replace('fa-moon', 'fa-sun');
    }
}

// =========================================
// 3. ONBOARDING (USER NAME) - REVISI
// =========================================
function saveName() {
    const nameValue = inputName.value.trim();
    if (nameValue) {
        username = nameValue;
        localStorage.setItem('taskAppUsername', username);
        
        welcomeScreen.classList.add('fade-out');
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            showMainApp();
        }, 500);
    } else {
        alert("Please enter your name!");
    }
}

function showMainApp() {
    mainApp.style.display = 'block';
    setupDateAndGreeting();
    render();
}

function resetName() {
    if (confirm(`Not ${username}? Change name?`)) {
        // Hapus nama
        localStorage.removeItem('taskAppUsername');
        username = '';
        inputName.value = ''; // Kosongkan input
        
        // Switch view kembali ke Welcome Screen (Tanpa Reload)
        mainApp.style.display = 'none';
        welcomeScreen.style.display = 'flex';
        welcomeScreen.classList.remove('fade-out');
    }
}

// =========================================
// 4. HEADER LOGIC
// =========================================
function setupDateAndGreeting() {
    const dateEl = document.getElementById('current-date');
    const greetEl = document.getElementById('greeting');
    
    const now = new Date();
    dateEl.innerText = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });

    const hour = now.getHours();
    let greeting = 'Good Morning';
    if (hour >= 12 && hour < 18) greeting = 'Good Afternoon';
    else if (hour >= 18) greeting = 'Good Evening';
    
    greetEl.innerText = `${greeting}, ${username}`; 
}

// =========================================
// 5. CORE FUNCTIONS & RENDER
// =========================================
function addTask() {
    const taskValue = inputTask.value.trim();
    const categoryValue = document.getElementById('input-category').value;
    if (!taskValue) return;
    
    todos.unshift({ id: Date.now(), text: taskValue, category: categoryValue, completed: false });
    inputTask.value = '';
    render(false);
}

function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        render(true);
    }
}

function deleteTask(id) {
    todos = todos.filter(t => t.id !== id);
    render(false);
}

function render(checkConfetti = false) {
    list.innerHTML = '';
    
    if (todos.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.setAttribute('draggable', true);
            li.dataset.id = todo.id;
            if (todo.completed) li.classList.add('completed');

            li.innerHTML = `
                <div class="drag-handle"><i class="fa-solid fa-grip-lines"></i></div>
                <div class="check-circle" onclick="toggleComplete(${todo.id})">
                    <i class="fa-solid fa-check"></i>
                </div>
                <div class="task-content">
                    <span class="task-text">${todo.text}</span>
                    <span class="tag">${todo.category}</span>
                </div>
                <button class="delete-btn" onclick="deleteTask(${todo.id})">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            `;
            addDragEvents(li);
            list.appendChild(li);
        });
    }
    updateProgress(checkConfetti);
    saveData();
}

function updateProgress(checkConfetti) {
    if (todos.length === 0) {
        progressBar.style.width = '0%'; progressText.innerText = '0%'; return;
    }
    const completedCount = todos.filter(t => t.completed).length;
    const percent = Math.round((completedCount / todos.length) * 100);
    progressBar.style.width = percent + '%'; progressText.innerText = percent + '%';

    if (percent === 100 && checkConfetti === true) {
        setTimeout(triggerConfetti, 300);
    }
}

function triggerConfetti() {
    const colors = ['#4F46E5', '#10B981', '#F59E0B'];
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6, x: 0.1 }, colors: colors });
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6, x: 0.9 }, colors: colors });
}

// =========================================
// 6. DRAG & DROP & UTILS
// =========================================
function addDragEvents(li) {
    li.addEventListener('dragstart', () => li.classList.add('dragging'));
    li.addEventListener('dragend', () => {
        li.classList.remove('dragging');
        saveNewOrder();
    });
}
list.addEventListener('dragover', (e) => {
    e.preventDefault();
    const after = getDragAfterElement(list, e.clientY);
    const dragging = document.querySelector('.dragging');
    if (after == null) list.appendChild(dragging);
    else list.insertBefore(dragging, after);
});
function getDragAfterElement(container, y) {
    const draggables = [...container.querySelectorAll('li:not(.dragging)')];
    return draggables.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
        else return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
function saveNewOrder() {
    const ids = [...list.querySelectorAll('li')].map(li => Number(li.dataset.id));
    todos.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    saveData();
}

function saveData() { localStorage.setItem('godTodos', JSON.stringify(todos)); }

// --- THEME FUNCTION (FIXED) ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    
    // SELEKTOR DIPERBAIKI: Hanya cari icon di dalam tombol .theme-toggle
    const icon = document.querySelector('.theme-toggle i'); 
    
    const isDark = document.body.classList.contains('dark-mode');
    if (icon) {
        icon.className = isDark ? 'fa-regular fa-sun' : 'fa-regular fa-moon';
    }
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Event Listeners
inputTask.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });
inputName.addEventListener('keypress', (e) => { if (e.key === 'Enter') saveName(); });

init();