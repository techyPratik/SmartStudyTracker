// Load data from localStorage or initialize empty
let data = {
    assignments: JSON.parse(localStorage.getItem('assignments')) || [],
    notes: JSON.parse(localStorage.getItem('notes')) || [],
    selfStudy: JSON.parse(localStorage.getItem('selfStudy')) || [],
    history: JSON.parse(localStorage.getItem('history')) || []
};

// Theme Management
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    const themeIcon = document.querySelector('.theme-icon');
    
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update icon
    themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

// Load saved theme on startup
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const html = document.documentElement;
    const themeIcon = document.querySelector('.theme-icon');
    
    html.setAttribute('data-theme', savedTheme);
    if (themeIcon) {
        themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('assignments', JSON.stringify(data.assignments));
    localStorage.setItem('notes', JSON.stringify(data.notes));
    localStorage.setItem('selfStudy', JSON.stringify(data.selfStudy));
    localStorage.setItem('history', JSON.stringify(data.history));
    updateHeaderStats();
}

// Add to history log
function addToHistory(type, action, title) {
    const historyEntry = {
        id: Date.now(),
        type,
        action,
        title,
        timestamp: new Date().toISOString()
    };
    data.history.unshift(historyEntry);
    saveData();
}

// Update header statistics
function updateHeaderStats() {
    document.getElementById('total-assignments').textContent = data.assignments.length;
    document.getElementById('total-notes').textContent = data.notes.length;
    const totalHours = data.selfStudy.reduce((sum, s) => sum + s.hours, 0);
    document.getElementById('total-hours').textContent = totalHours.toFixed(1);
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tab).classList.add('active');
    
    if (tab === 'history') renderHistory();
    if (tab === 'analytics') renderAnalytics();
}

// ============= ASSIGNMENT FUNCTIONS =============
function addAssignment() {
    const title = document.getElementById('assignment-title').value;
    const subject = document.getElementById('assignment-subject').value;
    const date = document.getElementById('assignment-date').value;
    const priority = document.getElementById('assignment-priority').value;
    const desc = document.getElementById('assignment-desc').value;

    if (!title || !subject || !date) {
        alert('Please fill in all required fields');
        return;
    }

    const assignment = {
        id: Date.now(),
        title,
        subject,
        date,
        priority,
        desc,
        completed: false,
        createdAt: new Date().toISOString()
    };

    data.assignments.push(assignment);
    addToHistory('assignment', 'added', title);
    saveData();
    renderAssignments();
    clearAssignmentForm();
}

function renderAssignments() {
    const list = document.getElementById('assignments-list');
    const searchTerm = document.getElementById('search-assignments')?.value.toLowerCase() || '';
    const filter = document.getElementById('filter-assignments')?.value || 'all';
    
    let filtered = data.assignments.filter(a => {
        const matchesSearch = a.title.toLowerCase().includes(searchTerm) || 
                            a.subject.toLowerCase().includes(searchTerm);
        if (!matchesSearch) return false;
        
        if (filter === 'all') return true;
        
        const dueDate = new Date(a.date);
        const today = new Date();
        const isOverdue = dueDate < today && !a.completed;
        
        if (filter === 'completed') return a.completed;
        if (filter === 'pending') return !a.completed && !isOverdue;
        if (filter === 'overdue') return isOverdue;
        
        return true;
    });
    
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No assignments found.</p></div>';
        return;
    }

    list.innerHTML = filtered.map(a => {
        const dueDate = new Date(a.date);
        const today = new Date();
        const isOverdue = dueDate < today && !a.completed;
        const status = a.completed ? 'completed' : (isOverdue ? 'overdue' : 'pending');

        return `
            <div class="item">
                <div class="item-header">
                    <div>
                        <div class="item-title">${a.title}</div>
                        <span class="status status-${status}">${status.toUpperCase()}</span>
                    </div>
                    <div class="item-actions">
                        ${!a.completed ? `<button class="btn-small btn-complete" onclick="toggleAssignment(${a.id})">✓ Complete</button>` : ''}
                        <button class="btn-small btn-delete" onclick="deleteAssignment(${a.id})">Delete</button>
                    </div>
                </div>
                ${a.desc ? `<div class="item-content">${a.desc}</div>` : ''}
                <div class="item-meta">
                    <span>📖 ${a.subject}</span>
                    <span>📅 Due: ${a.date}</span>
                    <span>⚡ ${a.priority.toUpperCase()}</span>
                </div>
            </div>
        `;
    }).join('');
}

function sortAssignments() {
    const sortBy = document.getElementById('sort-assignments').value;
    
    data.assignments.sort((a, b) => {
        if (sortBy === 'date') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'subject') return a.subject.localeCompare(b.subject);
        if (sortBy === 'priority') {
            const priority = { high: 3, medium: 2, low: 1 };
            return priority[b.priority] - priority[a.priority];
        }
        if (sortBy === 'status') return a.completed - b.completed;
        return 0;
    });
    
    renderAssignments();
}

function filterAssignments() {
    renderAssignments();
}

function toggleAssignment(id) {
    const assignment = data.assignments.find(a => a.id === id);
    if (assignment) {
        assignment.completed = !assignment.completed;
        addToHistory('assignment', assignment.completed ? 'completed' : 'reopened', assignment.title);
        saveData();
        renderAssignments();
    }
}

function deleteAssignment(id) {
    const assignment = data.assignments.find(a => a.id === id);
    if (assignment && confirm('Delete this assignment?')) {
        data.assignments = data.assignments.filter(a => a.id !== id);
        addToHistory('assignment', 'deleted', assignment.title);
        saveData();
        renderAssignments();
    }
}

function clearAssignmentForm() {
    document.getElementById('assignment-title').value = '';
    document.getElementById('assignment-subject').value = '';
    document.getElementById('assignment-date').value = '';
    document.getElementById('assignment-desc').value = '';
    document.getElementById('assignment-priority').value = 'low';
}

// ============= NOTES FUNCTIONS =============
function addNote() {
    const title = document.getElementById('note-title').value;
    const subject = document.getElementById('note-subject').value;
    const content = document.getElementById('note-content').value;
    const category = document.getElementById('note-category').value;

    if (!title || !content) {
        alert('Please fill in title and content');
        return;
    }

    const note = {
        id: Date.now(),
        title,
        subject,
        content,
        category,
        date: new Date().toISOString(),
        lastModified: new Date().toISOString()
    };

    data.notes.push(note);
    addToHistory('note', 'added', title);
    saveData();
    renderNotes();
    clearNoteForm();
}

function renderNotes() {
    const list = document.getElementById('notes-list');
    const searchTerm = document.getElementById('search-notes')?.value.toLowerCase() || '';
    
    let filtered = data.notes.filter(n => {
        return n.title.toLowerCase().includes(searchTerm) || 
               n.subject.toLowerCase().includes(searchTerm) ||
               n.content.toLowerCase().includes(searchTerm);
    });
    
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No notes found.</p></div>';
        return;
    }

    list.innerHTML = filtered.map(n => `
        <div class="item">
            <div class="item-header">
                <div>
                    <div class="item-title">${n.title}
                        <span class="category-badge">${n.category}</span>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn-small btn-delete" onclick="deleteNote(${n.id})">Delete</button>
                </div>
            </div>
            <div class="item-content">${n.content}</div>
            <div class="item-meta">
                <span>📖 ${n.subject}</span>
                <span>📅 ${new Date(n.date).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('');
}

function sortNotes() {
    const sortBy = document.getElementById('sort-notes').value;
    
    data.notes.sort((a, b) => {
        if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'subject') return a.subject.localeCompare(b.subject);
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return 0;
    });
    
    renderNotes();
}

function filterNotes() {
    renderNotes();
}

function deleteNote(id) {
    const note = data.notes.find(n => n.id === id);
    if (note && confirm('Delete this note?')) {
        data.notes = data.notes.filter(n => n.id !== id);
        addToHistory('note', 'deleted', note.title);
        saveData();
        renderNotes();
    }
}

function clearNoteForm() {
    document.getElementById('note-title').value = '';
    document.getElementById('note-subject').value = '';
    document.getElementById('note-content').value = '';
    document.getElementById('note-category').value = 'lecture';
}

// ============= SELF STUDY FUNCTIONS =============
let timerInterval = null;
let timerSeconds = 0;
let timerRunning = false;

function checkSubjectFilled() {
    const subject = document.getElementById('study-subject').value.trim();
    const startButton = document.getElementById('start-timer');
    const hint = document.getElementById('timer-hint');
    
    if (!startButton) return; // Safety check
    
    if (subject && !timerRunning) {
        startButton.disabled = false;
        startButton.style.cursor = 'pointer';
        if (hint) hint.textContent = 'Ready to start! Click the timer button';
    } else if (!timerRunning) {
        startButton.disabled = true;
        startButton.style.cursor = 'not-allowed';
        if (hint) hint.textContent = 'Please enter a subject to start the timer';
    }
}

function startTimer() {
    const subject = document.getElementById('study-subject').value.trim();
    
    if (!subject) {
        alert('Please enter a subject before starting the timer!');
        return;
    }
    
    // Set date to today if not set
    const dateInput = document.getElementById('study-date');
    if (!dateInput.value) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
    
    if (!timerRunning) {
        timerRunning = true;
        
        // Update UI
        const startBtn = document.getElementById('start-timer');
        const pauseBtn = document.getElementById('pause-timer');
        const stopBtn = document.getElementById('stop-timer');
        const hint = document.getElementById('timer-hint');
        const subjectInput = document.getElementById('study-subject');
        
        if (startBtn) startBtn.style.display = 'none';
        if (pauseBtn) pauseBtn.style.display = 'inline-block';
        if (stopBtn) stopBtn.style.display = 'inline-block';
        if (hint) hint.textContent = 'Timer is running...';
        if (subjectInput) subjectInput.disabled = true;
        
        // Clear any existing interval
        if (timerInterval) {
            clearInterval(timerInterval);
        }
        
        // Start the timer
        console.log('Timer started'); // Debug log
        timerInterval = setInterval(function() {
            timerSeconds++;
            console.log('Timer tick:', timerSeconds); // Debug log
            updateTimerDisplay();
        }, 1000);
        
        // Update display immediately
        updateTimerDisplay();
    }
}

function pauseTimer() {
    if (timerRunning) {
        timerRunning = false;
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        
        const pauseBtn = document.getElementById('pause-timer');
        const hint = document.getElementById('timer-hint');
        
        if (pauseBtn) {
            pauseBtn.textContent = '▶ Resume';
            pauseBtn.onclick = resumeTimer;
        }
        if (hint) hint.textContent = 'Timer paused';
        
        console.log('Timer paused at:', timerSeconds); // Debug log
    }
}

function resumeTimer() {
    if (!timerRunning) {
        timerRunning = true;
        
        const pauseBtn = document.getElementById('pause-timer');
        const hint = document.getElementById('timer-hint');
        
        if (pauseBtn) {
            pauseBtn.textContent = '⏸ Pause';
            pauseBtn.onclick = pauseTimer;
        }
        if (hint) hint.textContent = 'Timer is running...';
        
        // Clear any existing interval
        if (timerInterval) {
            clearInterval(timerInterval);
        }
        
        console.log('Timer resumed from:', timerSeconds); // Debug log
        timerInterval = setInterval(function() {
            timerSeconds++;
            console.log('Timer tick:', timerSeconds); // Debug log
            updateTimerDisplay();
        }, 1000);
    }
}

function stopTimer() {
    if (timerSeconds === 0 && !timerRunning) {
        alert('Timer hasn\'t been started yet!');
        return;
    }

    const subject = document.getElementById('study-subject').value;
    const date = document.getElementById('study-date').value;
    const topics = document.getElementById('study-topics').value;

    if (!subject || !date) {
        alert('Please fill in subject and date before stopping the timer');
        return;
    }

    // Stop the timer
    clearInterval(timerInterval);
    timerRunning = false;

    // Calculate hours from seconds (even if it's 0, we still save)
    const hours = parseFloat((timerSeconds / 3600).toFixed(4));

    const session = {
        id: Date.now(),
        subject,
        date,
        hours: Math.max(hours, 0.0003), // Minimum 1 second = 0.0003 hours
        topics,
        completed: true,
        createdAt: new Date().toISOString()
    };

    data.selfStudy.push(session);
    addToHistory('study', 'added', `${subject} - ${formatStudyDuration(session.hours)}`);
    saveData();
    renderSelfStudy();
    
    // Reset timer and UI
    const savedTime = formatStudyDuration(session.hours);
    timerSeconds = 0;
    updateTimerDisplay();
    document.getElementById('start-timer').style.display = 'inline-block';
    document.getElementById('start-timer').disabled = true;
    document.getElementById('pause-timer').style.display = 'none';
    document.getElementById('stop-timer').style.display = 'none';
    document.getElementById('pause-timer').textContent = '⏸ Pause';
    document.getElementById('pause-timer').onclick = pauseTimer;
    document.getElementById('timer-hint').textContent = 'Please enter a subject to start the timer';
    
    // Re-enable subject field
    document.getElementById('study-subject').disabled = false;
    
    clearStudyForm();
    
    alert(`Study session saved! Duration: ${savedTime}`);
}

function updateTimerDisplay() {
    const display = document.getElementById('timer-display');
    if (display) {
        const timeString = formatTime(timerSeconds);
        display.textContent = timeString;
        console.log('Display updated:', timeString); // Debug log
    } else {
        console.error('Timer display element not found!'); // Debug log
    }
}

function formatTime(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = Math.floor(totalSeconds % 60);
    
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function addStudySession() {
    const subject = document.getElementById('study-subject').value;
    const date = document.getElementById('study-date').value;
    const topics = document.getElementById('study-topics').value;

    // This function is no longer used with timer, but kept for compatibility
    alert('Please use the timer to track your study sessions!');
}

function renderSelfStudy() {
    const list = document.getElementById('selfstudy-list');
    const searchTerm = document.getElementById('search-study')?.value.toLowerCase() || '';
    const filter = document.getElementById('filter-study')?.value || 'all';
    
    let filtered = data.selfStudy.filter(s => {
        const matchesSearch = s.subject.toLowerCase().includes(searchTerm) || 
                            (s.topics && s.topics.toLowerCase().includes(searchTerm));
        if (!matchesSearch) return false;
        
        if (filter === 'all') return true;
        
        const sessionDate = new Date(s.date);
        const today = new Date();
        
        if (filter === 'week') {
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            return sessionDate >= weekAgo;
        }
        
        if (filter === 'month') {
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
            return sessionDate >= monthAgo;
        }
        
        return true;
    });
    
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No study sessions found.</p></div>';
        return;
    }

    // Calculate total hours per subject
    const subjectTotals = {};
    filtered.forEach(s => {
        subjectTotals[s.subject] = (subjectTotals[s.subject] || 0) + s.hours;
    });

    // Sort by date (most recent first)
    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

    list.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="margin-bottom: 15px;">📊 Study Summary</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                ${Object.entries(subjectTotals).map(([subject, hours]) => `
                    <div style="background: rgba(255,255,255,0.2); padding: 15px; border-radius: 8px;">
                        <div style="font-size: 1.1em; font-weight: 600;">${subject}</div>
                        <div style="font-size: 1.5em; margin-top: 5px;">${hours.toFixed(1)} hrs</div>
                    </div>
                `).join('')}
                <div style="background: rgba(255,255,255,0.2); padding: 15px; border-radius: 8px;">
                    <div style="font-size: 1.1em; font-weight: 600;">Total</div>
                    <div style="font-size: 1.5em; margin-top: 5px;">${filtered.reduce((sum, s) => sum + s.hours, 0).toFixed(1)} hrs</div>
                </div>
            </div>
        </div>
        ${sorted.map(s => `
            <div class="item">
                <div class="item-header">
                    <div>
                        <div class="item-title">${s.subject}</div>
                        <span class="status status-completed">COMPLETED</span>
                    </div>
                    <div class="item-actions">
                        <button class="btn-small btn-delete" onclick="deleteStudySession(${s.id})">Delete</button>
                    </div>
                </div>
                ${s.topics ? `<div class="item-content">${s.topics}</div>` : ''}
                <div class="item-meta">
                    <span>📅 ${s.date}</span>
                    <span>⏱️ ${formatStudyDuration(s.hours)}</span>
                </div>
            </div>
        `).join('')}
    `;
}

function formatStudyDuration(hours) {
    const totalSeconds = Math.floor(hours * 3600);
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    let result = '';
    if (hrs > 0) result += `${hrs}h `;
    if (mins > 0) result += `${mins}m `;
    if (secs > 0 || result === '') result += `${secs}s`;
    
    return result.trim();
}

function sortStudySessions() {
    const sortBy = document.getElementById('sort-study').value;
    
    data.selfStudy.sort((a, b) => {
        if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'subject') return a.subject.localeCompare(b.subject);
        if (sortBy === 'hours') return b.hours - a.hours;
        return 0;
    });
    
    renderSelfStudy();
}

function filterStudySessions() {
    renderSelfStudy();
}

function deleteStudySession(id) {
    const session = data.selfStudy.find(s => s.id === id);
    if (session && confirm('Delete this study session?')) {
        data.selfStudy = data.selfStudy.filter(s => s.id !== id);
        addToHistory('study', 'deleted', `${session.subject} - ${session.hours}h`);
        saveData();
        renderSelfStudy();
    }
}

function clearStudyForm() {
    document.getElementById('study-subject').value = '';
    document.getElementById('study-date').value = '';
    document.getElementById('study-topics').value = '';
}

// ============= HISTORY FUNCTIONS =============
function renderHistory() {
    const list = document.getElementById('history-list');
    const typeFilter = document.getElementById('history-filter')?.value || 'all';
    const periodFilter = document.getElementById('history-period')?.value || 'all';
    
    let filtered = data.history.filter(h => {
        if (typeFilter !== 'all') {
            if (typeFilter === 'assignments' && h.type !== 'assignment') return false;
            if (typeFilter === 'notes' && h.type !== 'note') return false;
            if (typeFilter === 'study' && h.type !== 'study') return false;
        }
        
        if (periodFilter !== 'all') {
            const historyDate = new Date(h.timestamp);
            const now = new Date();
            
            if (periodFilter === 'today') {
                return historyDate.toDateString() === now.toDateString();
            }
            
            if (periodFilter === 'week') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return historyDate >= weekAgo;
            }
            
            if (periodFilter === 'month') {
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                return historyDate >= monthAgo;
            }
        }
        
        return true;
    });
    
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state"><p>No activity history found.</p></div>';
        return;
    }
    
    const icons = {
        assignment: '📝',
        note: '📔',
        study: '📚'
    };
    
    list.innerHTML = filtered.map(h => `
        <div class="history-item">
            <div class="history-icon">${icons[h.type]}</div>
            <div class="history-content">
                <strong>${h.action.charAt(0).toUpperCase() + h.action.slice(1)}</strong> ${h.type}: ${h.title}
                <div class="history-time">${formatTimestamp(h.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

function filterHistory() {
    renderHistory();
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
}

// ============= ANALYTICS FUNCTIONS =============
function renderAnalytics() {
    renderStudyStats();
    renderAssignmentStats();
    renderSubjectDistribution();
    renderProductivityInsights();
}

function renderStudyStats() {
    const container = document.getElementById('study-stats');
    const totalHours = data.selfStudy.reduce((sum, s) => sum + s.hours, 0);
    const avgHours = data.selfStudy.length > 0 ? (totalHours / data.selfStudy.length) : 0;
    
    // Convert to hours, minutes, seconds
    const totalSeconds = Math.floor(totalHours * 3600);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const avgSeconds = Math.floor(avgHours * 3600);
    const avgH = Math.floor(avgSeconds / 3600);
    const avgM = Math.floor((avgSeconds % 3600) / 60);
    const avgS = avgSeconds % 60;
    
    container.innerHTML = `
        <div style="margin: 10px 0;">
            <strong>Total Study Time:</strong> ${hours}h ${minutes}m ${seconds}s
        </div>
        <div style="margin: 10px 0;">
            <strong>Total Sessions:</strong> ${data.selfStudy.length}
        </div>
        <div style="margin: 10px 0;">
            <strong>Average per Session:</strong> ${avgH}h ${avgM}m ${avgS}s
        </div>
    `;
}

function renderAssignmentStats() {
    const container = document.getElementById('assignment-stats');
    const total = data.assignments.length;
    const completed = data.assignments.filter(a => a.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? (completed / total * 100) : 0;
    
    container.innerHTML = `
        <div style="margin: 10px 0;">
            <strong>Total Assignments:</strong> ${total}
        </div>
        <div style="margin: 10px 0;">
            <strong>Completed:</strong> ${completed}
        </div>
        <div style="margin: 10px 0;">
            <strong>Pending:</strong> ${pending}
        </div>
        <div style="margin: 10px 0;">
            <strong>Completion Rate:</strong> ${completionRate.toFixed(0)}%
        </div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${completionRate}%"></div>
        </div>
    `;
}

function renderSubjectDistribution() {
    const container = document.getElementById('subject-distribution');
    
    const subjects = {};
    data.assignments.forEach(a => subjects[a.subject] = (subjects[a.subject] || 0) + 1);
    data.notes.forEach(n => subjects[n.subject] = (subjects[n.subject] || 0) + 1);
    data.selfStudy.forEach(s => subjects[s.subject] = (subjects[s.subject] || 0) + 1);
    
    const sorted = Object.entries(subjects).sort((a, b) => b[1] - a[1]);
    
    if (sorted.length === 0) {
        container.innerHTML = '<p>No data available</p>';
        return;
    }
    
    container.innerHTML = sorted.map(([subject, count]) => `
        <div style="margin: 10px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <strong>${subject}</strong>
                <span>${count} items</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${(count / sorted[0][1] * 100)}%"></div>
            </div>
        </div>
    `).join('');
}

function renderProductivityInsights() {
    const container = document.getElementById('productivity-insights');
    
    const insights = [];
    
    // Study consistency
    if (data.selfStudy.length > 0) {
        const recentStudy = data.selfStudy.filter(s => {
            const date = new Date(s.date);
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            return date >= weekAgo;
        });
        
        if (recentStudy.length >= 5) {
            insights.push('🎯 Great consistency! You studied 5+ times this week.');
        } else if (recentStudy.length === 0) {
            insights.push('📚 No study sessions this week. Time to catch up!');
        }
    }
    
    // Assignment completion
    const overdueAssignments = data.assignments.filter(a => {
        const dueDate = new Date(a.date);
        return dueDate < new Date() && !a.completed;
    });
    
    if (overdueAssignments.length > 0) {
        insights.push(`⚠️ You have ${overdueAssignments.length} overdue assignment${overdueAssignments.length > 1 ? 's' : ''}.`);
    } else if (data.assignments.length > 0) {
        insights.push('✅ No overdue assignments. Keep it up!');
    }
    
    // Most studied subject
    const studyBySubject = {};
    data.selfStudy.forEach(s => {
        studyBySubject[s.subject] = (studyBySubject[s.subject] || 0) + s.hours;
    });
    
    const topSubject = Object.entries(studyBySubject).sort((a, b) => b[1] - a[1])[0];
    if (topSubject) {
        const topSeconds = Math.floor(topSubject[1] * 3600);
        const h = Math.floor(topSeconds / 3600);
        const m = Math.floor((topSeconds % 3600) / 60);
        const s = topSeconds % 60;
        insights.push(`📖 Most studied: ${topSubject[0]} (${h}h ${m}m ${s}s)`);
    }
    
    if (insights.length === 0) {
        insights.push('Start adding data to see personalized insights!');
    }
    
    container.innerHTML = insights.map(i => `<div style="margin: 15px 0; padding: 10px; background: #f0f0f0; border-radius: 8px;">${i}</div>`).join('');
}

// ============= EXPORT & CLEAR FUNCTIONS =============
function exportData() {
    const exportData = {
        assignments: data.assignments,
        notes: data.notes,
        selfStudy: data.selfStudy,
        history: data.history,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student-tracker-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Data exported successfully!');
}

function clearAllData() {
    if (confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
        if (confirm('This will delete all assignments, notes, study sessions, and history. Continue?')) {
            data = {
                assignments: [],
                notes: [],
                selfStudy: [],
                history: []
            };
            saveData();
            renderAssignments();
            renderNotes();
            renderSelfStudy();
            renderHistory();
            alert('All data cleared!');
        }
    }
}

    // Setup event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load theme first
    loadTheme();
    
    // Search listeners
    const searchAssignments = document.getElementById('search-assignments');
    if (searchAssignments) {
        searchAssignments.addEventListener('input', renderAssignments);
    }
    
    const searchNotes = document.getElementById('search-notes');
    if (searchNotes) {
        searchNotes.addEventListener('input', renderNotes);
    }
    
    const searchStudy = document.getElementById('search-study');
    if (searchStudy) {
        searchStudy.addEventListener('input', renderSelfStudy);
    }
    
    // Subject field listener for timer
    const studySubject = document.getElementById('study-subject');
    if (studySubject) {
        studySubject.addEventListener('input', checkSubjectFilled);
    }
    
    // Initialize
    updateHeaderStats();
    renderAssignments();
    renderNotes();
    renderSelfStudy();
    
    // Initialize timer display
    updateTimerDisplay();
    
    console.log('App initialized'); // Debug log
});