// trackers.js - All tracking features (Workout PR, Weight, Net Worth charts)

// ===== WORKOUT PR TRACKER =====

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
  
  console.log('CSV Headers:', headers);
  
  // Find column indices with flexible matching
  const exerciseIndex = headers.findIndex(h => h.includes('exercise'));
  const dateIndex = headers.findIndex(h => h.includes('start') || h.includes('date'));
  const weightIndex = headers.findIndex(h => h.includes('weight'));
  const repsIndex = headers.findIndex(h => h.includes('reps'));
  
  console.log('Column indices:', { exerciseIndex, dateIndex, weightIndex, repsIndex });
  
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

// ===== WEIGHT TRACKER =====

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

console.log('Trackers loaded');
