document.addEventListener('DOMContentLoaded', () => {
    // ---------- Dark Mode ----------
    const darkToggle = document.getElementById('darkToggle');
    darkToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        darkToggle.innerText = document.body.classList.contains('dark-mode') ? "Light Mode" : "Dark Mode";
        // Update navbar button style (Bootstrap adapts via class)
    });

    // ---------- Tasks (same as before, with minor Bootstrap adjustments) ----------
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const taskInput = document.getElementById('taskInput');
    const taskDate = document.getElementById('taskDate');
    const taskCategory = document.getElementById('taskCategory');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');

    // Set default date to today
    if (!taskDate.value) {
        const today = new Date().toISOString().split('T')[0];
        taskDate.value = today;
    }

    addTaskBtn.addEventListener('click', addTask);

    function addTask() {
        const title = taskInput.value.trim();
        const date = taskDate.value;
        const category = taskCategory.value;
        if (!title || !date) return;

        tasks.push({ title, date, category, completed: false });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        taskInput.value = '';
        renderTasks();
        updateChart();
    }

    window.toggleTask = function(index) {
        tasks[index].completed = !tasks[index].completed;
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
        updateChart();
    };

    function renderTasks() {
        const selectedDate = taskDate.value;
        taskList.innerHTML = '';

        tasks.forEach((t, i) => {
            if (t.date === selectedDate) {
                const li = document.createElement('li');
                li.className = t.completed ? 'completed' : '';
                li.textContent = `${t.category}: ${t.title}`;
                li.dataset.index = i;
                li.addEventListener('click', (e) => {
                    const idx = e.currentTarget.dataset.index;
                    toggleTask(idx);
                });
                taskList.appendChild(li);
            }
        });
    }

    // ---------- Chart ----------
    const ctx = document.getElementById('analyticsChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Learning', 'Problem Solving', 'Project', 'Thinking', 'PHP Income'],
            datasets: [{
                label: 'Completed Tasks',
                data: [0, 0, 0, 0, 0],
                backgroundColor: ['#007bff', '#28a745', '#fd7e14', '#6f42c1', '#dc3545']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });

    function updateChart() {
        const counts = {
            Learning: 0,
            'Problem Solving': 0,
            Project: 0,
            Thinking: 0,
            'PHP Income': 0
        };
        tasks.filter(t => t.completed).forEach(t => {
            if (counts.hasOwnProperty(t.category)) counts[t.category]++;
        });
        chart.data.datasets[0].data = Object.values(counts);
        chart.update();
    }

    // ---------- Daily Routine Data (from roadmap) ----------
    const weeklyRoutine = {
        Sunday: [
            { time: '1h', task: 'Advanced Python Learning (OOP, memory, decorators, generators)' },
            { time: '45m', task: 'Problem Solving – Arrays / Strings (2–3 problems)' },
            { time: '45m', task: 'Backend Project – Flask structure, Auth system' },
            { time: '30m', task: 'Thinking Session – Code improvement, refactor, architecture basics' }
        ],
        Monday: [
            { time: '1h', task: 'Data Structures – Stack, Queue, Linked List' },
            { time: '45m', task: 'DSA Practice – related problems' },
            { time: '45m', task: 'Project Feature – API endpoint, DB connection' },
            { time: '30m', task: 'Concept Revision' }
        ],
        Tuesday: [
            { time: '1h', task: 'API Design – REST, HTTP methods, status codes' },
            { time: '45m', task: 'Problem Solving – Recursion / Sorting' },
            { time: '45m', task: 'Project Development – Build blog API, CRUD' },
            { time: '30m', task: 'System Thinking – How backend scales' }
        ],
        Wednesday: [
            { time: '1h', task: 'Database Optimization – Indexing, query optimization' },
            { time: '45m', task: 'DSA – Mixed practice' },
            { time: '45m', task: 'Refactor Code – Clean structure, folder organization' },
            { time: '30m', task: 'Documentation Writing' }
        ],
        Thursday: [
            { time: '1h', task: 'FastAPI Learning – Routing, DI, JWT basics' },
            { time: '45m', task: 'Problem Solving' },
            { time: '45m', task: 'API Testing – Postman, response handling' },
            { time: '30m', task: 'Architecture Thinking' }
        ],
        Friday: [
            { time: '1.5h', task: 'Laravel Practice – CRUD, Auth, Role & Permission' },
            { time: '1h', task: 'Freelance Preparation – Portfolio, demo project, marketplace research' },
            { time: '30m', task: 'Revision' }
        ],
        Saturday: [
            { time: '3h', task: 'Deep Project Work – Large feature, DB design, deployment practice, Git, Docker basics' }
        ]
    };

    // ---------- Today's Routine Auto-Update ----------
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayIndex = new Date().getDay(); // 0 = Sunday, 1 = Monday...
    const todayName = days[todayIndex];
    document.getElementById('todayDay').innerText = todayName;

    function renderTodaysRoutine() {
        const routineDiv = document.getElementById('dailyRoutine');
        const slots = weeklyRoutine[todayName] || [];
        let html = '';
        slots.forEach(item => {
            html += `<p><strong>${item.time}</strong> – ${item.task}</p>`;
        });
        routineDiv.innerHTML = html || '<p>No routine defined. Enjoy your day!</p>';
    }

    // ---------- Weekly Routine Table ----------
    function renderWeeklyTable() {
        const tbody = document.getElementById('weeklyRoutineTableBody');
        let html = '';
        days.forEach(day => {
            const slots = weeklyRoutine[day] || [];
            // Ensure 4 columns (some days have different counts)
            const col1 = slots[0] ? `${slots[0].time}: ${slots[0].task}` : '-';
            const col2 = slots[1] ? `${slots[1].time}: ${slots[1].task}` : '-';
            const col3 = slots[2] ? `${slots[2].time}: ${slots[2].task}` : '-';
            const col4 = slots[3] ? `${slots[3].time}: ${slots[3].task}` : '-';
            html += `<tr>
                <td><strong>${day}</strong></td>
                <td>${col1}</td>
                <td>${col2}</td>
                <td>${col3}</td>
                <td>${col4}</td>
            </tr>`;
        });
        tbody.innerHTML = html;
    }

    // ---------- Notes Feature (localStorage) ----------
    let notes = JSON.parse(localStorage.getItem('notes')) || [];

    const noteInput = document.getElementById('noteInput');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const notesList = document.getElementById('notesList');

    function renderNotes() {
        notesList.innerHTML = '';
        notes.slice().reverse().forEach((note, index) => {
            // Use original index for deletion (since reversed, we store original index)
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

        // Attach delete events
        document.querySelectorAll('.delete-note').forEach(btn => {
            btn.addEventListener('click', (e) => {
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

    // ---------- Event Listeners for Task Date Change ----------
    taskDate.addEventListener('change', renderTasks);

    // ---------- Initialise Everything ----------
    renderTodaysRoutine();
    renderWeeklyTable();
    renderTasks();
    updateChart();
    renderNotes();

    // Optional: Update today's routine at midnight (if page stays open)
    // Not implemented for simplicity.
});