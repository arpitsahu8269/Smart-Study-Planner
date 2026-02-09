/* ===== DATA STORAGE & INITIALIZATION ===== */
// Retrieve subjects from localStorage or create empty array if none exist
let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
// Retrieve tasks from localStorage or create empty array if none exist
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
// Retrieve schedules from localStorage or create empty array if none exist
let schedules = JSON.parse(localStorage.getItem("schedules")) || [];
// Retrieve saved theme preference (default to 'light' if not set)
let theme = localStorage.getItem("theme") || "light";

// Apply dark theme class to body if user previously selected dark mode
if (theme === "dark") document.body.classList.add("dark");

/* ===== DOM ELEMENT REFERENCES ===== */
// Store references to frequently accessed HTML elements for faster access

// Subject-related elements
const subjectList = document.getElementById("subjectList");
const subjectNameInput = document.getElementById("subjectName");
const prioritySelect = document.getElementById("priority");

// Task-related elements
const taskTitleInput = document.getElementById("taskTitle");
const taskDateInput = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");

// Schedule-related elements
const dayInput = document.getElementById("day");
const scheduleSubjectInput = document.getElementById("scheduleSubject");
const startInput = document.getElementById("start");
const endInput = document.getElementById("end");
const scheduleList = document.getElementById("scheduleList");

// Dashboard statistics elements
const totalSubjects = document.getElementById("totalSubjects");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

/* ===== SECTION NAVIGATION ===== */
// Function to show/hide sections when user clicks navigation buttons
function showSection(id) {
  // Hide all sections by removing 'active' class and adding 'hidden' class
  document.querySelectorAll(".section").forEach(sec => {
    sec.classList.remove("active");
    sec.classList.add("hidden");
  });
  // Remove 'active' highlighting from all navigation buttons
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  
  // Get reference to the section being opened
  const section = document.getElementById(id);
  // Get reference to the button that was clicked
  const btn = document.querySelector(`button[onclick="showSection('${id}')"]`);
  
  // Show the selected section if it exists
  if (section) {
    section.classList.remove("hidden");
    section.classList.add("active");
  }
  // Highlight the clicked button as active
  if (btn) btn.classList.add("active");
}

/* SUBJECTS */
function addSubject() {
  const name = subjectNameInput.value.trim();
  const priorityValue = prioritySelect.value;

  if (!name) {
    alert("Please enter a subject name.");
    subjectNameInput.focus();
    return;
  }

  subjects.push({ name, priority: priorityValue });
  localStorage.setItem("subjects", JSON.stringify(subjects));

  subjectNameInput.value = "";
  renderSubjects();
  updateDashboard();
}

function renderSubjects() {
  subjectList.innerHTML = "";
  if (!subjects.length) {
    subjectList.innerHTML = '<li class="muted"><i class="fas fa-inbox"></i> No subjects yet. Add one above.</li>';
    return;
  }

  subjects.forEach((s, i) => {
    const li = document.createElement('li');
    const priorityClass = `priority-${s.priority.toLowerCase()}`;
    li.innerHTML = `
      <span>
        <strong>${s.name}</strong>
        <span class="priority-badge ${priorityClass}">${s.priority}</span>
      </span>
    `;
    const del = document.createElement('button');
    del.className = 'btn btn-danger';
    del.innerHTML = '<i class="fas fa-trash"></i>';
    del.title = 'Delete subject';
    del.style.padding = '8px 12px';
    del.style.fontSize = '0.85em';
    del.onclick = () => {
      if (confirm('Delete this subject?')) {
        deleteSubject(i);
      }
    };
    li.appendChild(del);
    subjectList.appendChild(li);
  });
}

function deleteSubject(i) {
  subjects.splice(i, 1);
  localStorage.setItem("subjects", JSON.stringify(subjects));
  renderSubjects();
  updateDashboard();
}

/* TASKS */
function addTask() {
  const title = taskTitleInput.value.trim();
  const date = taskDateInput.value;
  if (!title) {
    alert('Please enter a task title.');
    taskTitleInput.focus();
    return;
  }

  tasks.push({ title, date, completed: false });
  localStorage.setItem("tasks", JSON.stringify(tasks));
  taskTitleInput.value = "";
  taskDateInput.value = "";
  renderTasks();
  showNotification('✅ Task added successfully!', 'success');
}

function renderTasks() {
  taskList.innerHTML = "";
  if (!tasks.length) {
    taskList.innerHTML = '<li class="muted"><i class="fas fa-inbox"></i> No tasks yet. Add a task above.</li>';
    updateDashboard();
    return;
  }

  tasks.forEach((t, i) => {
    const li = document.createElement('li');
    
    // Add completed class for styling
    if (t.completed) {
      li.classList.add('completed-task');
    }
    
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!t.completed;
    cb.onchange = () => toggleTask(i);
    li.appendChild(cb);

    const text = document.createElement('span');
    const taskText = t.completed ? `<strike>${t.title}</strike>` : t.title;
    const statusIcon = t.completed ? '<i class="fas fa-check-circle" style="color: #10b981; margin-left: 10px;"></i>' : '';
    const statusBadge = t.completed ? '<span class="task-badge completed-badge"><i class="fas fa-check"></i> Completed</span>' : '';
    text.innerHTML = taskText + (t.date ? ` <span style="opacity:0.7">(Due: ${new Date(t.date).toLocaleDateString()})</span>` : '') + statusIcon + statusBadge;
    li.appendChild(text);

    const del = document.createElement('button');
    del.innerHTML = '<i class="fas fa-trash"></i>';
    del.className = 'btn btn-danger';
    del.style.padding = '8px 12px';
    del.style.fontSize = '0.85em';
    del.onclick = () => {
      if (confirm('Delete this task?')) {
        deleteTask(i);
      }
    };
    li.appendChild(del);

    taskList.appendChild(li);
  });
  updateDashboard();
}

function toggleTask(i) {
  tasks[i].completed = !tasks[i].completed;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  
  // Add celebration effect when task is completed
  if (tasks[i].completed) {
    // Create confetti-like elements
    createCelebration();
    // Show a success message
    showNotification('🎉 Great job! Task completed!', 'success');
  }
  
  renderTasks();
}

function deleteTask(i) {
  tasks.splice(i, 1);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

/* SCHEDULE */
function addSchedule() {
  const day = dayInput.value.trim();
  const subject = scheduleSubjectInput.value.trim();
  const start = startInput.value;
  const end = endInput.value;

  if (!day || !subject || !start || !end) {
    alert('Please complete all schedule fields.');
    return;
  }

  schedules.push({ day, subject, start, end });
  localStorage.setItem("schedules", JSON.stringify(schedules));
  dayInput.value = scheduleSubjectInput.value = startInput.value = endInput.value = '';
  renderSchedule();
  updateDashboard();
}

function renderSchedule() {
  scheduleList.innerHTML = '';
  if (!schedules.length) {
    scheduleList.innerHTML = '<li class="muted"><i class="fas fa-inbox"></i> No schedule entries yet.</li>';
    return;
  }

  schedules.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>
        <strong>${s.day}</strong> - ${s.subject}
        <span style="opacity:0.7">${s.start} to ${s.end}</span>
      </span>
    `;
    const del = document.createElement('button');
    del.innerHTML = '<i class="fas fa-trash"></i>';
    del.className = 'btn btn-danger';
    del.style.padding = '8px 12px';
    del.style.fontSize = '0.85em';
    del.title = 'Delete schedule';
    del.onclick = () => {
      if (confirm('Delete this schedule?')) {
        schedules.splice(i, 1);
        localStorage.setItem('schedules', JSON.stringify(schedules));
        renderSchedule();
      }
    };
    li.appendChild(del);
    scheduleList.appendChild(li);
  });
}

/* DASHBOARD & ANALYTICS */
function updateDashboard() {
  totalSubjects.textContent = subjects.length;
  totalTasks.textContent = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  completedTasks.textContent = completed;

  const percent = tasks.length ? (completed / tasks.length) * 100 : 0;
  progressFill.style.width = percent + "%";
  progressText.textContent = `Progress: ${Math.round(percent)}%`;
  
  // Update completion rate in analytics
  const completionRate = document.getElementById('completionRate');
  if (completionRate) {
    completionRate.textContent = `${Math.round(percent)}%`;
  }
}

/* SETTINGS */
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme",
    document.body.classList.contains("dark") ? "dark" : "light");
}

function resetData() {
  if (!confirm('Are you sure? This will delete all your data and cannot be undone.')) return;
  localStorage.clear();
  subjects = [];
  tasks = [];
  schedules = [];
  renderSubjects();
  renderTasks();
  renderSchedule();
  updateDashboard();
  alert('All data has been reset!');
}

/* CELEBRATION & NOTIFICATIONS */
function createCelebration() {
  // Create floating particles
  for (let i = 0; i < 10; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: fixed;
      left: ${Math.random() * 100}%;
      top: 20%;
      font-size: ${20 + Math.random() * 20}px;
      opacity: 1;
      pointer-events: none;
      z-index: 9999;
      animation: float-up ${2 + Math.random()}s ease-out forwards;
    `;
    particle.textContent = ['🎉', '⭐', '✨', '🌟', '💫', '🎊'][Math.floor(Math.random() * 6)];
    document.body.appendChild(particle);
    
    setTimeout(() => particle.remove(), 2000);
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#10b981' : '#3b82f6'};
    color: white;
    border-radius: 8px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    animation: slideIn 0.3s ease, slideOut 0.3s ease 2.7s forwards;
    z-index: 9998;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => notification.remove(), 3000);
}

/* ADD ANIMATION STYLESHEET FOR FLOATING PARTICLES */
const style = document.createElement('style');
style.textContent = `
  @keyframes float-up {
    0% {
      transform: translateY(0) rotate(0deg);
      opacity: 1;
    }
    100% {
      transform: translateY(-100px) rotate(360deg);
      opacity: 0;
    }
  }
  
  @keyframes slideOut {
    0% {
      opacity: 1;
      transform: translateX(0);
    }
    100% {
      opacity: 0;
      transform: translateX(400px);
    }
  }
`;
document.head.appendChild(style);

/* INITIAL LOAD */
renderSubjects();
renderTasks();
renderSchedule();
updateDashboard();
showSection('dashboard');

// Small UX: submit on Enter for inputs
subjectNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addSubject(); });
taskTitleInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });
scheduleSubjectInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addSchedule(); });
