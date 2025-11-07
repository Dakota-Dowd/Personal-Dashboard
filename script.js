// script.js - Main entry point// script.js - Main entry point

// This file is kept for backwards compatibility and final initialization// This file is kept for backwards compatibility and initialization

// All functionality has been modularized into separate files in the js/ folder// All functionality has been modularized into separate files in the js/ folder



// Note: All modules are loaded via index.html in the correct order:// Note: All modules are loaded via index.html in the correct order:

// 1. quotes.js - Quote data// 1. quotes.js - Quote data

// 2. storage.js - localStorage wrapper and shared state// 2. storage.js - localStorage wrapper and shared state

// 3. main.js - Core app (tabs, clock, settings)// 3. main.js - Core app (tabs, clock, settings)

// 4. dashboard.js - Dashboard features  // 4. dashboard.js - Dashboard features

// 5. trackers.js - Chart-based trackers (workout, weight)// 5. trackers.js - Chart-based trackers (workout, weight)

// 6. tabs.js - Day/Week/Quarter tabs// 6. tabs.js - Day/Week/Quarter tabs

// 7. planner.js - Planner tab// 7. planner.js - Planner tab

// 8. exams.js - Exam management// 8. exams.js - Exam management

// 9. budget.js - Budget tracking// 9. budget.js - Budget tracking

// 10. script.js - This file (final initialization)// 10. script.js - This file (final initialization)



// Done - all modules loaded// Initialize clock and greeting

console.log('Reflection dashboard fully loaded - all modules initialized');function updateClock(){

  const now = new Date();
  const hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2,'0');
  nowEl.textContent = now.toLocaleString([], {hour: '2-digit', minute: '2-digit'});
  const isAM = hours < 12;
  const greet = hours < 12 ? 'Good morning, Dakota' : (hours < 18 ? 'Good afternoon, Dakota' : 'Good evening, Dakota');
  greetEl.textContent = greet;
}
setInterval(updateClock, 30_000); updateClock();

// Randomize quote on load
function pickQuote(){
  const q = QUOTES[Math.floor(Math.random()*QUOTES.length)];
  quoteEl.textContent = `"${q.replace(/"/g,'')}"`;
}
pickQuote();

// Tabs behavior
function setActiveTab(name){
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  tabContents.forEach(c => c.classList.toggle('active', c.id === name || (name==='spiritual' && c.id==='spiritual')));
  LS.set('activeTab', name);
}

tabs.forEach(t => t.addEventListener('click', ()=> setActiveTab(t.dataset.tab)));
// Default to saved or dashboard, but force personal if saved is a family tab
(() => {
  const saved = LS.get('activeTab','dashboard');
  const initial = (typeof saved === 'string' && saved.startsWith('family-')) ? 'dashboard' : saved;
  setActiveTab(initial);
})();

// Mode UI helpers

function updateAppModeUI() {
  const show = (selector) => { const el = document.querySelector(selector); if (el) el.style.display = ''; };
  const hide = (selector) => { const el = document.querySelector(selector); if (el) el.style.display = 'none'; };
  if (currentMode === 'family') {
    document.body.classList.add('family-mode');
    // Hide personal tabs
    hide('.tab[data-tab="dashboard"]');
    hide('.tab[data-tab="week"]');
    hide('.tab[data-tab="quarter"]');
    hide('.tab[data-tab="day"]');
    hide('.tab[data-tab="planner"]');
    // Show family tabs
    show('.tab[data-tab="family-dashboard"]');
    show('.tab[data-tab="family-week"]');
    show('.tab[data-tab="family-quarter"]');
    // Switch active to family dashboard
    setActiveTab('family-dashboard');
    const label = document.getElementById('app-mode-toggle-text');
    if (label) label.textContent = 'Switch to Personal Mode';
  } else {
    document.body.classList.remove('family-mode');
    // Show personal tabs
    show('.tab[data-tab="dashboard"]');
    show('.tab[data-tab="week"]');
    show('.tab[data-tab="quarter"]');
    show('.tab[data-tab="day"]');
    show('.tab[data-tab="planner"]');
    // Hide family tabs
    hide('.tab[data-tab="family-dashboard"]');
    hide('.tab[data-tab="family-week"]');
    hide('.tab[data-tab="family-quarter"]');
    // Switch active to personal dashboard
    setActiveTab('dashboard');
    const label = document.getElementById('app-mode-toggle-text');
    if (label) label.textContent = 'Switch to Family Mode';
  }
  const settingsDropdown = document.getElementById('settings-dropdown');
  if (settingsDropdown) settingsDropdown.style.display = 'none';
}

function setMode(mode) {
  currentMode = mode === 'family' ? 'family' : 'personal';
  updateAppModeUI();
}

// Flag to prevent auto-save during programmatic clearing
let isClearing = false;

// Auto-save inputs (text and number inputs)
document.querySelectorAll('input[data-key]').forEach(input => {
  const key = input.dataset.key;
  
  if (input.type === 'checkbox') {
    // Load checkbox state
    const checked = LS.get(key, false);
    input.checked = checked;
    // Save on change
    input.addEventListener('change', e => {
      if (!isClearing) LS.set(key, e.target.checked);
    });
  } else {
    // Load text/number input value
    const val = LS.get(key, '');
    if(val) input.value = val;
    // Save on input
    input.addEventListener('input', e => {
      if (!isClearing) LS.set(key, e.target.value);
    });
  }
});

// Auto-save textareas
document.querySelectorAll('textarea[data-key]').forEach(textarea => {
  const key = textarea.dataset.key;
  const val = LS.get(key, '');
  textarea.value = val;
  textarea.addEventListener('input', e => {
    if (!isClearing) LS.set(key, e.target.value);
  });
});

// Today's Assignments - Load from today's planner
function loadTodaysAssignments() {
  const assignmentsList = document.getElementById('todays-assignments-list');
  if (!assignmentsList) return;
  
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const dateKey = `planner_${year}_${month}_${day}_homework`;
  
  const todaysHomework = LS.get(dateKey, []);
  
  // Filter unchecked items
  const uncheckedHomework = todaysHomework.filter(hw => !hw.checked);
  
  if (uncheckedHomework.length === 0) {
    assignmentsList.innerHTML = '<p style="color:var(--text-muted);font-size:14px;margin:0;">No assignments for today! 🎉</p>';
    return;
  }
  
  assignmentsList.innerHTML = '';
  
  uncheckedHomework.forEach(hw => {
    const item = document.createElement('div');
    item.className = 'assignment-item';
    
    const text = document.createElement('span');
    text.className = 'assignment-text';
    text.textContent = hw.text || 'Untitled assignment';
    
    if (hw.class) {
      const classTag = document.createElement('span');
      classTag.className = 'assignment-class-tag';
      classTag.textContent = hw.class;
      item.appendChild(classTag);
    }
    
    item.appendChild(text);
    assignmentsList.appendChild(item);
  });
}

// Load today's assignments on page load
loadTodaysAssignments();

// Workout PR Tracker
const workoutPRData = {
  pullup: LS.get('workout_pr_pullup', []),
  bench: LS.get('workout_pr_bench', []),
  legpress: LS.get('workout_pr_legpress', [])
};

let pullupChart, benchChart, legpressChart;

function initWorkoutCharts() {
  const pullupCanvas = document.getElementById('pullup-chart');
  const benchCanvas = document.getElementById('bench-chart');
  const legpressCanvas = document.getElementById('legpress-chart');
  
  if (!pullupCanvas || !benchCanvas || !legpressCanvas) return;
  
  const chartConfig = (data, label, unit) => ({
    type: 'line',
    data: {
      labels: data.map(d => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: label,
        data: data.map(d => d.value),
        borderColor: 'rgba(30,120,255,1)',
        backgroundColor: 'rgba(30,120,255,0.1)',
        borderWidth: 3,
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(30,120,255,1)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.y} ${unit}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => value + ' ' + unit
          }
        }
      }
    }
  });
  
  // Destroy existing charts if they exist
  if (pullupChart) pullupChart.destroy();
  if (benchChart) benchChart.destroy();
  if (legpressChart) legpressChart.destroy();
  
  // Create new charts
  pullupChart = new Chart(pullupCanvas, chartConfig(workoutPRData.pullup, 'Pull Up PR', 'reps'));
  benchChart = new Chart(benchCanvas, chartConfig(workoutPRData.bench, 'Bench Press PR', 'lbs'));
  legpressChart = new Chart(legpressCanvas, chartConfig(workoutPRData.legpress, 'Leg Press PR', 'lbs'));
  
  // Update PR displays
  document.getElementById('pullup-pr').textContent = workoutPRData.pullup.length > 0 
    ? Math.max(...workoutPRData.pullup.map(d => d.value)) 
    : '--';
  document.getElementById('bench-pr').textContent = workoutPRData.bench.length > 0 
    ? Math.max(...workoutPRData.bench.map(d => d.value)) 
    : '--';
  document.getElementById('legpress-pr').textContent = workoutPRData.legpress.length > 0 
    ? Math.max(...workoutPRData.legpress.map(d => d.value)) 
    : '--';
}

// Initialize workout charts
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWorkoutCharts);
} else {
  initWorkoutCharts();
}

// Import Workout CSV
const importWorkoutBtn = document.getElementById('import-workout-btn');
const workoutCsvInput = document.getElementById('workout-csv-input');

if (importWorkoutBtn && workoutCsvInput) {
  importWorkoutBtn.addEventListener('click', () => {
    workoutCsvInput.click();
  });
  
  workoutCsvInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const csv = event.target.result;
      parseWorkoutCSV(csv);
    };
    reader.readAsText(file);
  });
}

function parseWorkoutCSV(csv) {
  const lines = csv.split('\n');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  console.log('CSV Headers:', headers); // Debug log
  
  // Find column indices with flexible matching
  const exerciseIndex = headers.findIndex(h => h.includes('exercise'));
  const dateIndex = headers.findIndex(h => h.includes('start') || h.includes('date'));
  const weightIndex = headers.findIndex(h => h.includes('weight'));
  const repsIndex = headers.findIndex(h => h.includes('reps'));
  
  console.log('Column indices:', { exerciseIndex, dateIndex, weightIndex, repsIndex }); // Debug log
  
  if (exerciseIndex === -1 || dateIndex === -1) {
    alert(`Invalid CSV format. Missing required columns.\nFound headers: ${headers.join(', ')}`);
    return;
  }
  
  // Track PRs by exercise
  const newPRs = {
    pullup: {},
    bench: {},
    legpress: {}
  };
  
  let processedRows = 0;
  
  // Process each row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Handle CSV with quoted values
    const cols = [];
    let current = '';
    let inQuotes = false;
    
    for (let char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    cols.push(current.trim()); // Push last column
    
  const exerciseRaw = cols[exerciseIndex] || '';
  const exercise = exerciseRaw.toLowerCase();
    const dateStr = cols[dateIndex];
    const weight = parseFloat(cols[weightIndex]) || 0;
    const reps = parseInt(cols[repsIndex]) || 0;
    
    if (!dateStr || !exercise) continue;
    
    const date = new Date(dateStr).toISOString().split('T')[0]; // YYYY-MM-DD format
    
    // Match exercises (case-insensitive, flexible)
    // Only count normal Pull Up, not Assisted
    if ((exercise.includes('pull up') || exercise.includes('pullup')) && !exerciseRaw.toLowerCase().includes('assist')) {
      if (reps > 0) {
        if (!newPRs.pullup[date] || reps > newPRs.pullup[date]) {
          newPRs.pullup[date] = reps;
        }
        processedRows++;
      }
    } else if (exercise.includes('isolateral') && exercise.includes('bench')) {
      if (weight > 0) {
        if (!newPRs.bench[date] || weight > newPRs.bench[date]) {
          newPRs.bench[date] = weight;
        }
        processedRows++;
      }
    } else if (exercise.includes('leg press')) {
      if (weight > 0) {
        if (!newPRs.legpress[date] || weight > newPRs.legpress[date]) {
          newPRs.legpress[date] = weight;
        }
        processedRows++;
      }
    }
  }
  
  console.log('Processed rows:', processedRows);
  console.log('New PRs:', newPRs);
  
  if (processedRows === 0) {
    alert('No matching exercises found in CSV. Looking for: Pull Up, Isolateral Bench Press, Leg Press');
    return;
  }
  
  // Merge with existing data
  function mergePRs(existing, newData) {
    const merged = {};
    
    // Add existing data
    existing.forEach(item => {
      merged[item.date] = item.value;
    });
    
    // Add/update with new data (only if it's a new PR for that date)
    Object.keys(newData).forEach(date => {
      if (!merged[date] || newData[date] > merged[date]) {
        merged[date] = newData[date];
      }
    });
    
    // Convert back to array and sort by date
    return Object.keys(merged)
      .map(date => ({ date, value: merged[date] }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }
  
  workoutPRData.pullup = mergePRs(workoutPRData.pullup, newPRs.pullup);
  workoutPRData.bench = mergePRs(workoutPRData.bench, newPRs.bench);
  workoutPRData.legpress = mergePRs(workoutPRData.legpress, newPRs.legpress);
  
  // Save to localStorage
  LS.set('workout_pr_pullup', workoutPRData.pullup);
  LS.set('workout_pr_bench', workoutPRData.bench);
  LS.set('workout_pr_legpress', workoutPRData.legpress);
  
  // Refresh charts
  initWorkoutCharts();
  
  const totalPRs = Object.keys(newPRs.pullup).length + Object.keys(newPRs.bench).length + Object.keys(newPRs.legpress).length;
  alert(`Workout data imported successfully!\nProcessed ${processedRows} rows\nFound ${totalPRs} PR dates`);
  workoutCsvInput.value = ''; // Reset file input
}

// Export Workout PRs
const exportWorkoutBtn = document.getElementById('export-workout-btn');
if (exportWorkoutBtn) {
  exportWorkoutBtn.addEventListener('click', () => {
    const rows = [['Exercise', 'PR Value', 'Date']];
    
    workoutPRData.pullup.forEach(d => {
      rows.push(['Pull Up', d.value + ' reps', d.date]);
    });
    
    workoutPRData.bench.forEach(d => {
      rows.push(['Isolateral Bench Press', d.value + ' lbs', d.date]);
    });
    
    workoutPRData.legpress.forEach(d => {
      rows.push(['Leg Press', d.value + ' lbs', d.date]);
    });
    
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workout_prs.csv';
    a.click();
    URL.revokeObjectURL(url);
  });
}

// Manual PR Entry
const addPullupBtn = document.getElementById('add-pullup-pr');
const addBenchBtn = document.getElementById('add-bench-pr');
const addLegpressBtn = document.getElementById('add-legpress-pr');

if (addPullupBtn) {
  addPullupBtn.addEventListener('click', () => {
    const dateInput = document.getElementById('pullup-date');
    const valueInput = document.getElementById('pullup-value');
    
    const date = dateInput.value;
    const value = parseInt(valueInput.value);
    
    if (!date || !value || value <= 0) {
      alert('Please enter both date and reps value');
      return;
    }
    
    // Add to data
    const existing = workoutPRData.pullup.find(d => d.date === date);
    if (existing) {
      if (value > existing.value) {
        existing.value = value;
      } else {
        alert('This date already has a PR of ' + existing.value + ' reps');
        return;
      }
    } else {
      workoutPRData.pullup.push({ date, value });
      workoutPRData.pullup.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    
    // Save and refresh
    LS.set('workout_pr_pullup', workoutPRData.pullup);
    initWorkoutCharts();
    
    // Clear inputs
    valueInput.value = '';
    alert('Pull Up PR added successfully!');
  });
}

if (addBenchBtn) {
  addBenchBtn.addEventListener('click', () => {
    const dateInput = document.getElementById('bench-date');
    const valueInput = document.getElementById('bench-value');
    
    const date = dateInput.value;
    const value = parseFloat(valueInput.value);
    
    if (!date || !value || value <= 0) {
      alert('Please enter both date and weight value');
      return;
    }
    
    // Add to data
    const existing = workoutPRData.bench.find(d => d.date === date);
    if (existing) {
      if (value > existing.value) {
        existing.value = value;
      } else {
        alert('This date already has a PR of ' + existing.value + ' lbs');
        return;
      }
    } else {
      workoutPRData.bench.push({ date, value });
      workoutPRData.bench.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    
    // Save and refresh
    LS.set('workout_pr_bench', workoutPRData.bench);
    initWorkoutCharts();
    
    // Clear inputs
    valueInput.value = '';
    alert('Bench Press PR added successfully!');
  });
}

if (addLegpressBtn) {
  addLegpressBtn.addEventListener('click', () => {
    const dateInput = document.getElementById('legpress-date');
    const valueInput = document.getElementById('legpress-value');
    
    const date = dateInput.value;
    const value = parseFloat(valueInput.value);
    
    if (!date || !value || value <= 0) {
      alert('Please enter both date and weight value');
      return;
    }
    
    // Add to data
    const existing = workoutPRData.legpress.find(d => d.date === date);
    if (existing) {
      if (value > existing.value) {
        existing.value = value;
      } else {
        alert('This date already has a PR of ' + existing.value + ' lbs');
        return;
      }
    } else {
      workoutPRData.legpress.push({ date, value });
      workoutPRData.legpress.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    
    // Save and refresh
    LS.set('workout_pr_legpress', workoutPRData.legpress);
    initWorkoutCharts();
    
    // Clear inputs
    valueInput.value = '';
    alert('Leg Press PR added successfully!');
  });
}

// Weight Tracker
const weightData = LS.get('weight_data', []);
let weightChart;

function initWeightChart() {
  const weightCanvas = document.getElementById('weight-chart');
  if (!weightCanvas) return;
  
  if (weightChart) weightChart.destroy();
  
  weightChart = new Chart(weightCanvas, {
    type: 'line',
    data: {
      labels: weightData.map(d => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })),
      datasets: [{
        label: 'Weight (lbs)',
        data: weightData.map(d => d.weight),
        borderColor: 'rgba(30,120,255,1)',
        backgroundColor: 'rgba(30,120,255,0.1)',
        borderWidth: 3,
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: 'rgba(30,120,255,1)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.y} lbs`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (value) => value + ' lbs'
          }
        }
      }
    }
  });
}

// Initialize weight chart
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWeightChart);
} else {
  initWeightChart();
}

// Add Weight Entry
const addWeightBtn = document.getElementById('add-weight-btn');
if (addWeightBtn) {
  addWeightBtn.addEventListener('click', () => {
    const dateInput = document.getElementById('weight-date');
    const valueInput = document.getElementById('weight-value');
    
    const date = dateInput.value;
    const weight = parseFloat(valueInput.value);
    
    if (!date || !weight || weight <= 0) {
      alert('Please enter both date and weight value');
      return;
    }
    
    // Check if date exists
    const existingIndex = weightData.findIndex(d => d.date === date);
    if (existingIndex !== -1) {
      if (confirm(`Replace existing weight of ${weightData[existingIndex].weight} lbs for this date?`)) {
        weightData[existingIndex].weight = weight;
      } else {
        return;
      }
    } else {
      weightData.push({ date, weight });
      weightData.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    
    // Save and refresh
    LS.set('weight_data', weightData);
    initWeightChart();
    
    // Clear inputs
    valueInput.value = '';
    alert('Weight added successfully!');
  });
}

// Export Weight Data
const exportWeightBtn = document.getElementById('export-weight-btn');
if (exportWeightBtn) {
  exportWeightBtn.addEventListener('click', () => {
    if (weightData.length === 0) {
      alert('No weight data to export');
      return;
    }
    
    const rows = [['Date', 'Weight (lbs)']];
    weightData.forEach(d => {
      rows.push([d.date, d.weight]);
    });
    
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weight_data.csv';
    a.click();
    URL.revokeObjectURL(url);
  });
}

// Weight Chart Blur Toggle
const showWeightBtn = document.getElementById('show-weight-btn');
const weightChartContainer = document.getElementById('weight-chart-container');
if (showWeightBtn && weightChartContainer) {
  let weightVisible = false;
  
  // Always start blurred for privacy
  weightChartContainer.classList.add('weight-chart-blurred');
  showWeightBtn.textContent = 'Show Chart';
  
  // Toggle on click
  showWeightBtn.addEventListener('click', () => {
    weightVisible = !weightVisible;
    weightChartContainer.classList.toggle('weight-chart-blurred');
    showWeightBtn.textContent = weightVisible ? 'Hide Chart' : 'Show Chart';
  });
}

// Reflections autosave
const reflections = document.getElementById('reflections');
if (reflections) {
  reflections.value = LS.get('weekly_reflections','');
  reflections.addEventListener('input', e=> LS.set('weekly_reflections', e.target.value));
}

// Quarter Tab - Dynamic Quarter Generation
function initQuartersTab() {
  const quartersContainer = document.getElementById('quarters-container');
  if (!quartersContainer) {
    console.log('quarters-container not found');
    return;
  }

  console.log('Initializing quarters tab...');

  // Get current date
  const now = new Date();
  const currentMonth = now.getMonth(); // 0-11
  const currentYear = now.getFullYear();
  
  // Calculate current quarter (1-4)
  const currentQuarter = Math.floor(currentMonth / 3) + 1;
  
  console.log(`Current quarter: Q${currentQuarter} ${currentYear}`);
  
  // Function to get quarter name with month range
  function getQuarterName(q, year) {
    const monthRanges = {
      1: '(Jan.-Mar.)',
      2: '(Apr.-Jun.)',
      3: '(Jul.-Sep.)',
      4: '(Oct.-Dec.)'
    };
    return `Q${q} - ${year} ${monthRanges[q]}`;
  }
  
  // Function to calculate next quarter
  function getNextQuarter(q, year) {
    if (q === 4) {
      return { quarter: 1, year: year + 1 };
    }
    return { quarter: q + 1, year: year };
  }
  
  // Generate only current quarter
  const quarterName = getQuarterName(currentQuarter, currentYear);
  const identityKey = `quarter_identity_${currentQuarter}_${currentYear}`;
  const behaviorKey = `quarter_behavior_${currentQuarter}_${currentYear}`;
  const outcomeKey = `quarter_outcome_${currentQuarter}_${currentYear}`;
  
  console.log(`Creating quarter card: ${quarterName}`);
  
  // Create quarter card
  const card = document.createElement('div');
  card.className = 'quarter-card current';
  
  const title = document.createElement('h3');
  title.textContent = `${quarterName}`;
  
  // Text: "In order to become"
  const label1 = document.createElement('p');
  label1.textContent = 'In order to become';
  label1.style.marginTop = '0';
  label1.style.marginBottom = '8px';
  label1.style.fontSize = '14px';
  label1.style.color = '#64748b';
  
  // Input 1: Identity
  const identityInput = document.createElement('input');
  identityInput.type = 'text';
  identityInput.placeholder = '[IDENTITY]';
  identityInput.dataset.key = identityKey;
  const savedIdentity = LS.get(identityKey, '');
  if (savedIdentity) identityInput.value = savedIdentity;
  identityInput.addEventListener('input', (e) => {
    LS.set(identityKey, e.target.value);
  });
  
  // Text: "I will"
  const label2 = document.createElement('p');
  label2.textContent = 'I will';
  label2.style.marginTop = '16px';
  label2.style.marginBottom = '8px';
  label2.style.fontSize = '14px';
  label2.style.color = '#64748b';
  
  // Input 2: Behavior
  const behaviorInput = document.createElement('input');
  behaviorInput.type = 'text';
  behaviorInput.placeholder = "'[BEHAVIOR] at [TIME] in [LOCATION]' or 'After I [CURRENT HABIT], I will [NEW HABIT]'";
  behaviorInput.dataset.key = behaviorKey;
  const savedBehavior = LS.get(behaviorKey, '');
  if (savedBehavior) behaviorInput.value = savedBehavior;
  behaviorInput.addEventListener('input', (e) => {
    LS.set(behaviorKey, e.target.value);
  });
  
  // Text: "with hopes that"
  const label3 = document.createElement('p');
  label3.textContent = 'with hopes that';
  label3.style.marginTop = '16px';
  label3.style.marginBottom = '8px';
  label3.style.fontSize = '14px';
  label3.style.color = '#64748b';
  
  // Input 3: Outcome
  const outcomeInput = document.createElement('input');
  outcomeInput.type = 'text';
  outcomeInput.placeholder = '[OUTCOME]';
  outcomeInput.dataset.key = outcomeKey;
  const savedOutcome = LS.get(outcomeKey, '');
  if (savedOutcome) outcomeInput.value = savedOutcome;
  outcomeInput.addEventListener('input', (e) => {
    LS.set(outcomeKey, e.target.value);
  });
  
  // Append all elements to card
  card.appendChild(title);
  card.appendChild(label1);
  card.appendChild(identityInput);
  card.appendChild(label2);
  card.appendChild(behaviorInput);
  card.appendChild(label3);
  card.appendChild(outcomeInput);
  quartersContainer.appendChild(card);
  
  console.log('Quarters tab initialized successfully');
}

// Initialize quarters when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuartersTab);
} else {
  initQuartersTab();
}

// Planner Tab - Dynamic Day Generation
function initPlannerTab() {
  const plannerContainer = document.getElementById('planner-days-container');
  if (!plannerContainer) {
    console.log('planner-days-container not found');
    return;
  }

  console.log('Initializing planner tab...');

  // Get today's date
  const today = new Date();
  const todayDayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Check if extended view is enabled
  const isExtendedView = LS.get('planner_extended_view', false);
  
  // Calculate number of days to show
  let daysToShow = 7; // Default: 7 days from today
  
  if (isExtendedView) {
    // Extended view: show rest of this week + all of next week
    // Calculate days until end of this week (Saturday)
    const daysUntilSaturday = (6 - todayDayOfWeek + 7) % 7;
    // Add 7 days for next full week, plus 1 for today
    daysToShow = daysUntilSaturday + 7 + 1;
  }
  
  // Clear existing content
  plannerContainer.innerHTML = '';
  
  // Track if we've added the "Next Week" divider
  let nextWeekDividerAdded = false;
  
  // Generate days
  for (let i = 0; i < daysToShow; i++) {
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + i);
    const currentDayOfWeek = currentDate.getDay();
    
    // Add divider when transitioning to Monday (day 1)
    // Only add once when we hit the first Monday after starting day
    if (!nextWeekDividerAdded && i > 0 && currentDayOfWeek === 1 && todayDayOfWeek !== 1) {
      const divider = document.createElement('div');
      divider.className = 'planner-divider';
      divider.textContent = '— Next Week —';
      plannerContainer.appendChild(divider);
      nextWeekDividerAdded = true;
    }
    
    // Format the date
    const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'short' });
    const dayNumber = currentDate.getDate();
    
    // Create storage keys with date
    const dateKey = `planner_${currentDate.getFullYear()}_${currentDate.getMonth()}_${currentDate.getDate()}`;
    const examToggleKey = `${dateKey}_exam_toggle`;
    const examNameKey = `${dateKey}_exam_name`;
    const homeworkKey = `${dateKey}_homework`;
    
    // Create day card
    const card = document.createElement('div');
    card.className = 'planner-day-card';
    card.dataset.date = dateKey;
    
    // Header with title and exam toggle
    const header = document.createElement('div');
    header.className = 'planner-day-header';
    
    const title = document.createElement('h3');
    title.textContent = `${dayName} - ${monthName}. ${dayNumber}`;
    
    // Exam toggle
    const examToggleContainer = document.createElement('div');
    examToggleContainer.className = 'exam-toggle-container';
    
    const examLabel = document.createElement('span');
    examLabel.className = 'exam-toggle-label';
    examLabel.textContent = 'Exam';
    
    const toggleLabel = document.createElement('label');
    toggleLabel.className = 'toggle-switch';
    
    const toggleInput = document.createElement('input');
    toggleInput.type = 'checkbox';
    toggleInput.dataset.key = examToggleKey;
    const savedToggle = LS.get(examToggleKey, false);
    toggleInput.checked = savedToggle;
    
    const toggleSlider = document.createElement('span');
    toggleSlider.className = 'toggle-slider';
    
    toggleLabel.appendChild(toggleInput);
    toggleLabel.appendChild(toggleSlider);
    examToggleContainer.appendChild(examLabel);
    examToggleContainer.appendChild(toggleLabel);
    
    header.appendChild(title);
    header.appendChild(examToggleContainer);
    card.appendChild(header);
    
    // Exam input (conditional)
    const examInputContainer = document.createElement('div');
    examInputContainer.className = 'exam-input-container';
    examInputContainer.style.display = savedToggle ? 'block' : 'none';
    
    const examInput = document.createElement('input');
    examInput.type = 'text';
    examInput.className = 'exam-input';
    examInput.placeholder = 'Exam name';
    examInput.dataset.key = examNameKey;
    const savedExamName = LS.get(examNameKey, '');
    if (savedExamName) examInput.value = savedExamName;
    
    examInput.addEventListener('input', (e) => {
      if (!isClearing) LS.set(examNameKey, e.target.value);
    });
    
    examInputContainer.appendChild(examInput);
    card.appendChild(examInputContainer);
    
    // Toggle exam input visibility
    toggleInput.addEventListener('change', (e) => {
      if (!isClearing) {
        LS.set(examToggleKey, e.target.checked);
        examInputContainer.style.display = e.target.checked ? 'block' : 'none';
      }
    });
    
    // Homework section
    const homeworkSection = document.createElement('div');
    homeworkSection.className = 'homework-section';
    
    // Get global classes list
    const classesKey = 'homework_classes';
    
    function renderHomework() {
      homeworkSection.innerHTML = '';
      let currentHomework = LS.get(homeworkKey, []);
      let availableClasses = LS.get(classesKey, []);
      
      // Migrate old string format to new object format
      let needsMigration = false;
      currentHomework = currentHomework.map(hw => {
        if (typeof hw === 'string') {
          needsMigration = true;
          return { text: hw, checked: false, class: null };
        }
        // Ensure class property exists
        if (!hw.hasOwnProperty('class')) {
          hw.class = null;
        }
        return hw;
      });
      
      if (needsMigration) {
        LS.set(homeworkKey, currentHomework);
      }
      
      currentHomework.forEach((hw, index) => {
        const hwItem = document.createElement('div');
        hwItem.className = 'homework-item';
        hwItem.draggable = true;
        hwItem.dataset.index = index;
        
        // Drag handle
        const dragHandle = document.createElement('div');
        dragHandle.className = 'drag-handle';
        dragHandle.innerHTML = '⋮⋮';
        dragHandle.title = 'Drag to reorder';
        
        // Drag events
        hwItem.addEventListener('dragstart', (e) => {
          hwItem.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/html', hwItem.innerHTML);
        });
        
        hwItem.addEventListener('dragend', (e) => {
          hwItem.classList.remove('dragging');
        });
        
        hwItem.addEventListener('dragover', (e) => {
          e.preventDefault();
          const draggingItem = homeworkSection.querySelector('.dragging');
          if (draggingItem && draggingItem !== hwItem) {
            const allItems = [...homeworkSection.querySelectorAll('.homework-item')];
            const draggingIndex = allItems.indexOf(draggingItem);
            const targetIndex = allItems.indexOf(hwItem);
            
            if (draggingIndex < targetIndex) {
              hwItem.parentNode.insertBefore(draggingItem, hwItem.nextSibling);
            } else {
              hwItem.parentNode.insertBefore(draggingItem, hwItem);
            }
          }
        });
        
        hwItem.addEventListener('drop', (e) => {
          e.preventDefault();
          // Save new order to localStorage
          const allItems = [...homeworkSection.querySelectorAll('.homework-item')];
          const homework = LS.get(homeworkKey, []);
          const newOrder = allItems.map(item => {
            const oldIndex = parseInt(item.dataset.index);
            return homework[oldIndex];
          });
          LS.set(homeworkKey, newOrder);
          renderHomework();
        });
        
        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'homework-checkbox';
        checkbox.checked = hw.checked || false;
        checkbox.addEventListener('change', (e) => {
          if (!isClearing) {
            const homework = LS.get(homeworkKey, []);
            homework[index].checked = e.target.checked;
            LS.set(homeworkKey, homework);
            // Update text styling
            hwInput.style.textDecoration = e.target.checked ? 'line-through' : 'none';
            hwInput.style.opacity = e.target.checked ? '0.6' : '1';
            // Refresh dashboard if this is today
            loadTodaysAssignments();
          }
        });
        
        const hwInput = document.createElement('input');
        hwInput.type = 'text';
        hwInput.className = 'homework-input';
        hwInput.placeholder = 'Homework item';
        hwInput.value = hw.text || '';
        hwInput.style.textDecoration = hw.checked ? 'line-through' : 'none';
        hwInput.style.opacity = hw.checked ? '0.6' : '1';
        
        hwInput.addEventListener('input', (e) => {
          if (!isClearing) {
            const homework = LS.get(homeworkKey, []);
            homework[index].text = e.target.value;
            LS.set(homeworkKey, homework);
          }
        });
        
        // Class selector dropdown
        const classSelector = document.createElement('select');
        classSelector.className = 'homework-class-selector';
        
        // Add "No class" option
        const noClassOption = document.createElement('option');
        noClassOption.value = '';
        noClassOption.textContent = 'No class';
        classSelector.appendChild(noClassOption);
        
        // Add separator
        const separator = document.createElement('option');
        separator.disabled = true;
        separator.textContent = '────────';
        classSelector.appendChild(separator);
        
        // Add available classes
        availableClasses.forEach(className => {
          const option = document.createElement('option');
          option.value = className;
          option.textContent = className;
          classSelector.appendChild(option);
        });
        
        // Set current value
        classSelector.value = hw.class || '';
        
        classSelector.addEventListener('change', (e) => {
          if (!isClearing) {
            const homework = LS.get(homeworkKey, []);
            homework[index].class = e.target.value || null;
            LS.set(homeworkKey, homework);
          }
        });
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-homework-btn';
        deleteBtn.textContent = '×';
        deleteBtn.addEventListener('click', () => {
          const homework = LS.get(homeworkKey, []);
          homework.splice(index, 1);
          LS.set(homeworkKey, homework);
          renderHomework();
        });
        
        hwItem.appendChild(checkbox);
        hwItem.appendChild(hwInput);
        hwItem.appendChild(classSelector);
        hwItem.appendChild(deleteBtn);
        hwItem.appendChild(dragHandle);
        homeworkSection.appendChild(hwItem);
      });
      
      // Add homework button
      const addBtn = document.createElement('button');
      addBtn.className = 'add-homework-btn';
      addBtn.textContent = '+ Add Homework';
      addBtn.addEventListener('click', () => {
        const homework = LS.get(homeworkKey, []);
        homework.push({ text: '', checked: false, class: null });
        LS.set(homeworkKey, homework);
        renderHomework();
      });
      
      homeworkSection.appendChild(addBtn);
    }
    
    renderHomework();
    card.appendChild(homeworkSection);
    plannerContainer.appendChild(card);
  }
  
  console.log('Planner tab initialized successfully');
}

// Initialize planner when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPlannerTab);
} else {
  initPlannerTab();
}

// Planner Settings Dropdown and Popups
const plannerSettingsBtn = document.getElementById('planner-settings-btn');
const plannerSettingsDropdown = document.getElementById('planner-settings-dropdown');
const classesKey = 'homework_classes';

// Toggle dropdown
if (plannerSettingsBtn && plannerSettingsDropdown) {
  plannerSettingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = plannerSettingsDropdown.style.display === 'block';
    plannerSettingsDropdown.style.display = isVisible ? 'none' : 'block';
    
    // Update toggle text when opening dropdown
    if (!isVisible) {
      updateViewToggleText();
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!plannerSettingsDropdown.contains(e.target) && e.target !== plannerSettingsBtn) {
      plannerSettingsDropdown.style.display = 'none';
    }
  });
}

// Extended View Toggle
const toggleExtendedViewBtn = document.getElementById('toggle-extended-view');
const viewToggleText = document.getElementById('view-toggle-text');

function updateViewToggleText() {
  const isExtendedView = LS.get('planner_extended_view', false);
  if (viewToggleText) {
    viewToggleText.textContent = isExtendedView ? 'Show 7 Days' : 'Show Extended View';
  }
}

if (toggleExtendedViewBtn) {
  toggleExtendedViewBtn.addEventListener('click', () => {
    const currentValue = LS.get('planner_extended_view', false);
    LS.set('planner_extended_view', !currentValue);
    updateViewToggleText();
    initPlannerTab();
    plannerSettingsDropdown.style.display = 'none';
  });
}

// Initialize toggle text on page load
updateViewToggleText();

// Add Class Popup
const addClassMenu = document.getElementById('add-class-menu');
const addClassPopup = document.getElementById('add-class-popup');
const addClassInput = document.getElementById('add-class-input');
const addClassConfirm = document.getElementById('add-class-confirm');
const addClassCancel = document.getElementById('add-class-cancel');

if (addClassMenu && addClassPopup) {
  addClassMenu.addEventListener('click', () => {
    plannerSettingsDropdown.style.display = 'none';
    addClassPopup.style.display = 'flex';
    addClassInput.value = '';
    addClassInput.focus();
  });

  addClassConfirm.addEventListener('click', () => {
    const className = addClassInput.value.trim();
    if (className) {
      let classes = LS.get(classesKey, []);
      if (!classes.includes(className)) {
        classes.push(className);
        LS.set(classesKey, classes);
        initPlannerTab();
        addClassPopup.style.display = 'none';
      } else {
        alert('Class already exists!');
      }
    }
  });

  addClassCancel.addEventListener('click', () => {
    addClassPopup.style.display = 'none';
  });

  // Close on overlay click
  addClassPopup.addEventListener('click', (e) => {
    if (e.target === addClassPopup) {
      addClassPopup.style.display = 'none';
    }
  });
}

// Remove Class Popup
const removeClassMenu = document.getElementById('remove-class-menu');
const removeClassPopup = document.getElementById('remove-class-popup');
const removeClassList = document.getElementById('remove-class-list');
const removeClassConfirm = document.getElementById('remove-class-confirm');
const removeClassCancel = document.getElementById('remove-class-cancel');

if (removeClassMenu && removeClassPopup) {
  removeClassMenu.addEventListener('click', () => {
    plannerSettingsDropdown.style.display = 'none';
    const classes = LS.get(classesKey, []);
    
    if (classes.length === 0) {
      alert('No classes to remove');
      return;
    }

    // Populate class list
    removeClassList.innerHTML = '';
    classes.forEach(className => {
      const item = document.createElement('div');
      item.className = 'class-item';
      item.innerHTML = `
        <input type="checkbox" value="${className}">
        <span>${className}</span>
      `;
      removeClassList.appendChild(item);
    });

    removeClassPopup.style.display = 'flex';
  });

  removeClassConfirm.addEventListener('click', () => {
    const checkboxes = removeClassList.querySelectorAll('input[type="checkbox"]:checked');
    if (checkboxes.length === 0) {
      alert('Please select at least one class to remove');
      return;
    }

    const classesToRemove = Array.from(checkboxes).map(cb => cb.value);
    
    if (confirm(`Remove ${classesToRemove.length} class(es)?`)) {
      let classes = LS.get(classesKey, []);
      classes = classes.filter(c => !classesToRemove.includes(c));
      LS.set(classesKey, classes);

      // Unassign from all homework items
      const storageKeys = Object.keys(localStorage);
      storageKeys.forEach(key => {
        if (key.includes('planner_') && key.endsWith('_homework')) {
          let dayHomework = LS.get(key, []);
          dayHomework = dayHomework.map(hw => {
            if (classesToRemove.includes(hw.class)) {
              hw.class = null;
            }
            return hw;
          });
          LS.set(key, dayHomework);
        }
      });

      initPlannerTab();
      removeClassPopup.style.display = 'none';
    }
  });

  removeClassCancel.addEventListener('click', () => {
    removeClassPopup.style.display = 'none';
  });

  // Close on overlay click
  removeClassPopup.addEventListener('click', (e) => {
    if (e.target === removeClassPopup) {
      removeClassPopup.style.display = 'none';
    }
  });
}

// Add Exam Popup
const addExamMenu = document.getElementById('add-exam-menu');
const addExamPopup = document.getElementById('add-exam-popup');
const addExamName = document.getElementById('add-exam-name');
const addExamStart = document.getElementById('add-exam-start');
const addExamEnd = document.getElementById('add-exam-end');
const addExamConfirm = document.getElementById('add-exam-confirm');
const addExamCancel = document.getElementById('add-exam-cancel');

if (addExamMenu && addExamPopup) {
  addExamMenu.addEventListener('click', () => {
    plannerSettingsDropdown.style.display = 'none';
    addExamPopup.style.display = 'flex';
    addExamName.value = '';
    addExamStart.value = '';
    addExamEnd.value = '';
    addExamName.focus();
  });

  addExamConfirm.addEventListener('click', () => {
    const examName = addExamName.value.trim();
    const startDate = addExamStart.value;
    const endDate = addExamEnd.value;

    if (!examName) {
      alert('Please enter an exam name');
      return;
    }

    if (!startDate || !endDate) {
      alert('Please select both start and end dates');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      alert('End date must be after start date');
      return;
    }

    // Add exam to upcoming exams list in sidebar
    const exams = LS.get('upcoming_exams', []);
    exams.push({
      name: examName,
      openDate: startDate,
      closeDate: endDate
    });

    LS.set('upcoming_exams', exams);
    loadExams(); // Refresh the upcoming exams display
    addExamPopup.style.display = 'none';
  });

  addExamCancel.addEventListener('click', () => {
    addExamPopup.style.display = 'none';
  });

  // Close on overlay click
  addExamPopup.addEventListener('click', (e) => {
    if (e.target === addExamPopup) {
      addExamPopup.style.display = 'none';
    }
  });
}

// Update Planner Button - Remove past days
const updatePlannerBtn = document.getElementById('update-planner');
if (updatePlannerBtn) {
  updatePlannerBtn.addEventListener('click', () => {
    if (confirm('Remove all past day sections? Today and future days will remain.')) {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset to start of day
      
      // Get all day cards
      const dayCards = document.querySelectorAll('.planner-day-card');
      
      dayCards.forEach(card => {
        const dateKey = card.dataset.date;
        if (dateKey) {
          // Parse the date from the key format: planner_YYYY_M_D
          const parts = dateKey.split('_');
          const cardDate = new Date(parseInt(parts[1]), parseInt(parts[2]), parseInt(parts[3]));
          
          // If card date is before today, remove it and all related data
          if (cardDate < today) {
            // Remove all localStorage keys for this day
            localStorage.removeItem(dateKey);
            localStorage.removeItem(dateKey + '_exam_toggle');
            localStorage.removeItem(dateKey + '_exam_name');
            localStorage.removeItem(dateKey + '_homework');
            card.remove();
          }
        }
      });
      
      // Reinitialize to regenerate days
      initPlannerTab();
      
      console.log('Past planner days removed');
    }
  });
}

// Budget handling
// Budget handling
const budgetGoal = document.getElementById('budget-goal');
const budgetSpent = document.getElementById('budget-spent');
const budgetFill = document.getElementById('budget-fill');
const budgetText = document.getElementById('budget-text');

function updateBudgetUI(){
  if(!budgetGoal || !budgetSpent) return; // Elements may not exist in new layout
  const goal = parseFloat(LS.get('budget_goal', 0))||0;
  const spent = parseFloat(LS.get('budget_spent',0))||0;
  const pct = goal>0 ? Math.min(100, (spent/goal)*100) : 0;
  if(budgetFill) budgetFill.style.width = pct + '%';
  if(budgetText) budgetText.textContent = `${pct.toFixed(0)}% used — ${formatCurrency(spent)} / ${formatCurrency(goal)}`;
}

if(budgetGoal && budgetSpent){
  budgetGoal.value = LS.get('budget_goal','');
  budgetSpent.value = LS.get('budget_spent','');
  [budgetGoal, budgetSpent].forEach(el => el.addEventListener('input', e => { LS.set(el.id==='budget-goal' ? 'budget_goal' : 'budget_spent', e.target.value); updateBudgetUI(); }));
  updateBudgetUI();
}

// Accessibility: keyboard tabs
tabs.forEach((t,i)=> t.addEventListener('keydown', (e)=>{ if(e.key==='ArrowRight') tabs[(i+1)%tabs.length].focus(); if(e.key==='ArrowLeft') tabs[(i-1+tabs.length)%tabs.length].focus(); }));

// Small UX: smooth tab switching visual cue
Array.from(document.querySelectorAll('.tab')).forEach(el=> el.addEventListener('click', ()=> document.querySelector('main').scrollIntoView({behavior:'smooth'})));

// Week Tab - Clear Week Button
const clearWeekBtn = document.getElementById('clear-week');
if (clearWeekBtn) {
  clearWeekBtn.addEventListener('click', () => {
    if (confirm('Clear all Week tab data? This will uncheck all boxes and clear all text inputs.')) {
      // Set flag to prevent auto-save
      isClearing = true;
      
      // Clear all checkboxes
      const weekCheckboxes = [
        'week_cleanup_backlog',
        'week_cleanup_minddump',
        'week_review_wentwell_check',
        'week_review_didnt_check',
        'week_review_quarterly_check',
        'week_plan_calendar',
        'week_plan_tasks',
        'week_dream_check'
      ];
      
      weekCheckboxes.forEach(key => {
        localStorage.removeItem(key);
        const checkbox = document.querySelector(`[data-key="${key}"]`);
        if (checkbox) checkbox.checked = false;
      });
      
      // Clear all text inputs
      const weekTextInputs = [
        'week_review_wentwell',
        'week_review_didnt',
        'week_review_quarterly',
        'week_dream'
      ];
      
      weekTextInputs.forEach(key => {
        localStorage.removeItem(key);
        const input = document.querySelector(`[data-key="${key}"]`);
        if (input) input.value = '';
      });
      
      // Reset flag after a short delay
      setTimeout(() => {
        isClearing = false;
      }, 100);
      
      console.log('Week tab cleared');
    }
  });
}

// Day Tab - Brain Dump Collapsible
const brainDumpHeader = document.getElementById('brain-dump-header');
const brainDumpToggle = document.getElementById('brain-dump-toggle');
const brainDumpContent = document.getElementById('brain-dump-content');

if (brainDumpHeader && brainDumpToggle && brainDumpContent) {
  // Load saved collapsed state (default: expanded = false/not collapsed)
  const isCollapsed = LS.get('day_brain_dump_collapsed', false);
  
  if (isCollapsed) {
    brainDumpContent.style.maxHeight = '0';
    brainDumpContent.style.marginTop = '0';
    brainDumpContent.style.opacity = '0';
    brainDumpToggle.style.transform = 'rotate(-90deg)';
    brainDumpToggle.textContent = '▶';
  } else {
    brainDumpContent.style.maxHeight = '500px';
    brainDumpContent.style.marginTop = '12px';
    brainDumpContent.style.opacity = '1';
  }
  
  // Toggle collapse on header click
  brainDumpHeader.addEventListener('click', () => {
    const currentlyCollapsed = brainDumpContent.style.maxHeight === '0px';
    
    if (currentlyCollapsed) {
      // Expand
      brainDumpContent.style.maxHeight = '500px';
      brainDumpContent.style.marginTop = '12px';
      brainDumpContent.style.opacity = '1';
      brainDumpToggle.style.transform = 'rotate(0deg)';
      brainDumpToggle.textContent = '▼';
      LS.set('day_brain_dump_collapsed', false);
    } else {
      // Collapse
      brainDumpContent.style.maxHeight = '0';
      brainDumpContent.style.marginTop = '0';
      brainDumpContent.style.opacity = '0';
      brainDumpToggle.style.transform = 'rotate(-90deg)';
      brainDumpToggle.textContent = '▶';
      LS.set('day_brain_dump_collapsed', true);
    }
  });
}

// Day Tab - Clear Day Button
const clearDayBtn = document.getElementById('clear-day');
if (clearDayBtn) {
  clearDayBtn.addEventListener('click', () => {
    if (confirm('Clear all Day tab data? This will clear all text fields.')) {
      // Set flag to prevent auto-save
      isClearing = true;
      
      // Clear all Day tab text fields
      const dayFields = [
        'day_brain_dump',
        'day_priority',
        'day_notes'
      ];
      
      dayFields.forEach(key => {
        localStorage.removeItem(key);
        const field = document.querySelector(`[data-key="${key}"]`);
        if (field) field.value = '';
      });
      
      // Reset flag after a short delay
      setTimeout(() => {
        isClearing = false;
      }, 100);
      
      console.log('Day tab cleared');
    }
  });
}

// Settings Dropdown
const settingsBtn = document.getElementById('settings-btn');
const settingsDropdown = document.getElementById('settings-dropdown');

if (settingsBtn && settingsDropdown) {
  // Toggle dropdown on button click
  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = settingsDropdown.style.display === 'block';
    settingsDropdown.style.display = isVisible ? 'none' : 'block';
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!settingsDropdown.contains(e.target) && e.target !== settingsBtn) {
      settingsDropdown.style.display = 'none';
    }
  });
}

// Dark Mode Toggle (in settings dropdown)
const darkModeToggle = document.getElementById('dark-mode-toggle-dropdown');
console.log('Dark mode button found:', darkModeToggle);
if (darkModeToggle) {
  // Load saved dark mode preference
  const isDarkMode = LS.get('dark_mode', false);
  console.log('Saved dark mode preference:', isDarkMode);
  if (isDarkMode) {
    document.body.classList.add('dark-mode');
    darkModeToggle.textContent = '☀️ Toggle Light Mode';
  }
  
  // Toggle dark mode on button click
  darkModeToggle.addEventListener('click', () => {
    console.log('Dark mode button clicked!');
    const isCurrentlyDark = document.body.classList.toggle('dark-mode');
    console.log('Is now dark mode:', isCurrentlyDark);
    LS.set('dark_mode', isCurrentlyDark);
    
    // Update button text
    if (isCurrentlyDark) {
      darkModeToggle.textContent = '☀️ Toggle Light Mode';
    } else {
      darkModeToggle.textContent = '🌙 Toggle Dark Mode';
    }
  });
} else {
  console.error('Dark mode button NOT found!');
}

// App Mode Toggle (in settings dropdown) - defaults to Personal Mode on reload
const appModeToggle = document.getElementById('app-mode-toggle');
if (appModeToggle) {
  appModeToggle.addEventListener('click', () => {
    const next = currentMode === 'personal' ? 'family' : 'personal';
    setMode(next);
  });
}

// Upcoming Exams Management
function loadExams() {
  const examsList = document.getElementById('exams-list');
  if (!examsList) return;
  
  const exams = LS.get('upcoming_exams', []);
  
  if (exams.length === 0) {
    examsList.innerHTML = '<p style="color:var(--text-muted);font-size:13px;margin:0;">No upcoming exams</p>';
    return;
  }
  
  // Sort exams by close date
  exams.sort((a, b) => new Date(a.closeDate) - new Date(b.closeDate));
  
  examsList.innerHTML = '';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset to start of day for comparison
  
  exams.forEach((exam, index) => {
    // Check if exam is currently active (today is between start and end dates)
    // Parse dates as local dates to avoid timezone issues
    const openDate = new Date(exam.openDate + 'T00:00:00');
    const closeDate = new Date(exam.closeDate + 'T00:00:00');
    
    const isActive = today >= openDate && today <= closeDate;
    
    const examItem = document.createElement('div');
    const baseStyle = 'display:flex;justify-content:space-between;align-items:center;padding:10px;background:var(--input-bg);border:1px solid var(--border);border-radius:8px;margin-bottom:8px;';
    const activeStyle = isActive ? 'box-shadow:0 0 0 3px rgba(255,191,0,0.3);' : '';
    examItem.style.cssText = baseStyle + activeStyle;
    
    const examInfo = document.createElement('div');
    examInfo.style.cssText = 'flex:1;';
    
    const examName = document.createElement('div');
    examName.style.cssText = 'font-size:14px;font-weight:600;color:var(--text-primary);margin-bottom:4px;';
    examName.textContent = exam.name;
    
    const examDates = document.createElement('div');
    examDates.style.cssText = 'font-size:12px;color:var(--text-secondary);';
    const closeDay = closeDate.toLocaleDateString('en-US', { weekday: 'short' });
    const closeFormatted = closeDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    examDates.textContent = `${closeDay}, ${closeFormatted}`;
    
    examInfo.appendChild(examName);
    examInfo.appendChild(examDates);
    
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = 'display:flex;gap:8px;align-items:center;';
    
    const editBtn = document.createElement('button');
    editBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5l2 2L6 12H4v-2l7.5-7.5z"/><path d="M10.5 3.5l2 2"/></svg>';
    editBtn.style.cssText = 'background:transparent;border:0;color:var(--text-muted);cursor:pointer;padding:4px;width:28px;height:28px;line-height:1;border-radius:6px;transition:all 150ms ease;opacity:0.5;display:flex;align-items:center;justify-content:center;';
    editBtn.addEventListener('mouseover', () => {
      editBtn.style.background = 'rgba(var(--blue),0.08)';
      editBtn.style.opacity = '1';
    });
    editBtn.addEventListener('mouseout', () => {
      editBtn.style.background = 'transparent';
      editBtn.style.opacity = '0.5';
    });
    editBtn.addEventListener('click', () => {
      openEditExamPopup(exam, index);
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.style.cssText = 'background:transparent;border:0;color:var(--text-muted);font-size:24px;cursor:pointer;padding:0;width:24px;height:24px;line-height:1;';
    deleteBtn.addEventListener('click', () => {
      if (confirm(`Delete exam "${exam.name}"?`)) {
        exams.splice(index, 1);
        LS.set('upcoming_exams', exams);
        loadExams();
      }
    });
    
    buttonContainer.appendChild(editBtn);
    buttonContainer.appendChild(deleteBtn);
    
    examItem.appendChild(examInfo);
    examItem.appendChild(buttonContainer);
    examsList.appendChild(examItem);
  });
}

// Edit Exam Popup
const editExamPopup = document.getElementById('edit-exam-popup');
const editExamName = document.getElementById('edit-exam-name');
const editExamStart = document.getElementById('edit-exam-start');
const editExamEnd = document.getElementById('edit-exam-end');
const editExamConfirm = document.getElementById('edit-exam-confirm');
const editExamCancel = document.getElementById('edit-exam-cancel');

let currentEditIndex = null;

function openEditExamPopup(exam, index) {
  currentEditIndex = index;
  editExamName.value = exam.name;
  editExamStart.value = exam.openDate;
  editExamEnd.value = exam.closeDate;
  editExamPopup.style.display = 'flex';
  editExamName.focus();
}

if (editExamPopup) {
  editExamConfirm.addEventListener('click', () => {
    const examName = editExamName.value.trim();
    const startDate = editExamStart.value;
    const endDate = editExamEnd.value;

    if (!examName) {
      alert('Please enter an exam name');
      return;
    }

    if (!startDate || !endDate) {
      alert('Please select both start and end dates');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      alert('End date must be after start date');
      return;
    }

    // Update exam
    const exams = LS.get('upcoming_exams', []);
    exams[currentEditIndex] = {
      name: examName,
      openDate: startDate,
      closeDate: endDate
    };

    LS.set('upcoming_exams', exams);
    loadExams();
    editExamPopup.style.display = 'none';
    currentEditIndex = null;
  });

  editExamCancel.addEventListener('click', () => {
    editExamPopup.style.display = 'none';
    currentEditIndex = null;
  });

  // Close on overlay click
  editExamPopup.addEventListener('click', (e) => {
    if (e.target === editExamPopup) {
      editExamPopup.style.display = 'none';
      currentEditIndex = null;
    }
  });
}


// LeetCode Problems Tracker logic
const LEETCODE_KEY = 'leetcode_problems_done';
const LEETCODE_GOAL = 150;
const leetcodeCountEl = document.getElementById('leetcode-count');
const leetcodePlusBtn = document.getElementById('leetcode-plus');
const leetcodeMinusBtn = document.getElementById('leetcode-minus');

function updateLeetcodeCountDisplay() {
  let count = LS.get(LEETCODE_KEY, 0);
  if (typeof count !== 'number' || isNaN(count)) count = 0;
  leetcodeCountEl.textContent = count;
}

if (leetcodePlusBtn && leetcodeMinusBtn && leetcodeCountEl) {
  // Initialize
  updateLeetcodeCountDisplay();
  leetcodePlusBtn.addEventListener('click', () => {
    let count = LS.get(LEETCODE_KEY, 0);
    if (typeof count !== 'number' || isNaN(count)) count = 0;
    if (count < LEETCODE_GOAL) {
      count++;
      LS.set(LEETCODE_KEY, count);
      updateLeetcodeCountDisplay();
    }
  });
  leetcodeMinusBtn.addEventListener('click', () => {
    let count = LS.get(LEETCODE_KEY, 0);
    if (typeof count !== 'number' || isNaN(count)) count = 0;
    if (count > 0) {
      count--;
      LS.set(LEETCODE_KEY, count);
      updateLeetcodeCountDisplay();
    }
  });
}

// Load exams on page load
loadExams();

// Done
console.log('Reflection dashboard loaded');

