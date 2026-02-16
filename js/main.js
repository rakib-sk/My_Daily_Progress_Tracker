document.addEventListener('DOMContentLoaded', () => {
    // Dark Mode
    const darkToggle = document.getElementById('darkToggle');
    darkToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        darkToggle.innerText = document.body.classList.contains('dark-mode') ? "Light Mode" : "Dark Mode";
    });

    // Tasks
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const taskInput = document.getElementById('taskInput');
    const taskDate = document.getElementById('taskDate');
    const filterDate = document.getElementById('filterDate');
    const taskCategory = document.getElementById('taskCategory');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const progressBar = document.getElementById('progressBar');

    if (!taskDate.value) taskDate.value = new Date().toISOString().split('T')[0];
    filterDate.value = new Date().toISOString().split('T')[0];

    addTaskBtn.addEventListener('click', addTask);
    filterDate.addEventListener('change', renderTasks);

    function addTask() {
        const title = taskInput.value.trim();
        const date = taskDate.value;
        const category = taskCategory.value;
        if (!title || !date) return;

        tasks.push({ title, date, category, completed: false });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        taskInput.value = '';
        renderTasks();
    }

    function toggleTask(index) {
        tasks[index].completed = !tasks[index].completed;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function deleteTask(index) {
        if (confirm("Are you sure you want to delete this task?")) {
            tasks.splice(index, 1);
            localStorage.setItem('tasks', JSON.stringify(tasks));
            renderTasks();
        }
    }

    function editTask(index) {
        const t = tasks[index];
        const newTitle = prompt("Edit Task Title:", t.title);
        if (newTitle !== null && newTitle.trim() !== "") {
            t.title = newTitle.trim();
            const newCategory = prompt("Edit Task Category:", t.category);
            if (newCategory !== null && newCategory.trim() !== "") t.category = newCategory.trim();
            localStorage.setItem('tasks', JSON.stringify(tasks));
            renderTasks();
        }
    }

    function renderTasks() {
        const selectedDate = filterDate.value;
        taskList.innerHTML = '';
        let completedCount = 0;
        let totalCount = 0;

        tasks.forEach((t, i) => {
            if (t.date === selectedDate) {
                totalCount++;
                if (t.completed) completedCount++;
                const li = document.createElement('li');
                li.className = t.completed ? 'completed' : '';
                li.innerHTML = `
                    <span class="task-text">${t.category}: ${t.title}</span>
                    <span>
                        <button class="btn btn-sm btn-info me-1 edit-task">Edit</button>
                        <button class="btn btn-sm btn-danger delete-task">&times;</button>
                    </span>
                `;
                li.querySelector('.task-text').addEventListener('click', () => toggleTask(i));
                li.querySelector('.delete-task').addEventListener('click', () => deleteTask(i));
                li.querySelector('.edit-task').addEventListener('click', () => editTask(i));
                taskList.appendChild(li);
            }
        });

        const progress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
        progressBar.style.width = progress + '%';
        progressBar.innerText = progress + '%';
    }

    renderTasks();

    // Notes
    let notes = JSON.parse(localStorage.getItem('notes')) || [];
    const noteInput = document.getElementById('noteInput');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const notesList = document.getElementById('notesList');

    function renderNotes() {
        notesList.innerHTML = '';
        notes.slice().reverse().forEach((note, index) => {
            const originalIndex = notes.length - 1 - index;
            const noteDiv = document.createElement('div');
            noteDiv.className = 'note-item';
            noteDiv.innerHTML = `
                <div class="note-content">${note.text}</div>
                <div class="note-date">${note.date}</div>
                <button class="delete-note" data-index="${originalIndex}">&times;</button>
            `;
            notesList.appendChild(noteDiv);
        });

        document.querySelectorAll('.delete-note').forEach(btn => {
            btn.addEventListener('click', e => {
                const idx = e.target.dataset.index;
                notes.splice(idx, 1);
                localStorage.setItem('notes', JSON.stringify(notes));
                renderNotes();
            });
        });
    }

    saveNoteBtn.addEventListener('click', () => {
        const text = noteInput.value.trim();
        if (!text) return;
        const date = new Date().toLocaleString();
        notes.push({ text, date });
        localStorage.setItem('notes', JSON.stringify(notes));
        noteInput.value = '';
        renderNotes();
    });

    renderNotes();
});