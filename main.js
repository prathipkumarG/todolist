// JavaScript code for the To-Do List website

const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

let currentFilter = 'all';

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = function() {
        currentFilter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks();
    };
});

function renderTasks() {
    taskList.innerHTML = '';
    let filteredTasks = tasks;
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if (currentFilter === 'notCompleted') {
        filteredTasks = tasks.filter(t => !t.completed);
    }
    filteredTasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.completed ? ' completed' : '');
        li.dataset.id = task.id;

        if (task.editing) {
            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.value = task.text;
            editInput.className = 'edit-input';
            editInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') finishEdit(task.id, editInput.value);
            });
            li.appendChild(editInput);

            const saveBtn = document.createElement('button');
            saveBtn.textContent = 'Save';
            saveBtn.onclick = () => finishEdit(task.id, editInput.value);
            li.appendChild(saveBtn);

            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.onclick = () => cancelEdit(task.id);
            li.appendChild(cancelBtn);
        } else {
            const span = document.createElement('span');
            span.textContent = task.text;
            span.style.flex = '1';
            span.onclick = () => toggleComplete(task.id);
            li.appendChild(span);

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.textContent = '✏️';
            editBtn.title = 'Edit';
            editBtn.onclick = () => startEdit(task.id);
            actions.appendChild(editBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '🗑️';
            deleteBtn.title = 'Delete';
            deleteBtn.onclick = (e) => {
                e.stopPropagation();
                deleteTask(task.id);
            };
            actions.appendChild(deleteBtn);

            li.appendChild(actions);
        }
        taskList.appendChild(li);
    });
    updateSummary();
}

function updateSummary() {
    const completed = tasks.filter(t => t.completed).length;
    const notCompleted = tasks.length - completed;
    document.getElementById('taskSummary').textContent =
        `Completed: ${completed} | Not Completed: ${notCompleted}`;
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ id: Date.now(), text, completed: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

function toggleComplete(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
}

function startEdit(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, editing: true } : task
    );
    renderTasks();
}

function finishEdit(id, newText) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, text: newText.trim() || task.text, editing: false }
            : task
    );
    saveTasks();
    renderTasks();
}

function cancelEdit(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, editing: false } : task
    );
    renderTasks();
}



addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});

renderTasks();

document.getElementById('clearAllBtn').onclick = function() {
    if (confirm('Are you sure you want to clear all tasks?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
};