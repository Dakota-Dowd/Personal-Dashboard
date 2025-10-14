// Helpers for localStorage
const LS = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(e){ return fallback } },
  set(key, val){ try{ localStorage.setItem(key, JSON.stringify(val)) }catch(e){}
  }
}

// DOM elements
const nowEl = document.getElementById('now');
const greetEl = document.getElementById('greeting');
const quoteEl = document.getElementById('quote');
const tabs = Array.from(document.querySelectorAll('.tab'));
const tabContents = Array.from(document.querySelectorAll('.tab-content'));

// Initialize clock and greeting
function updateClock(){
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
// Default to saved or dashboard
setActiveTab(LS.get('activeTab','dashboard'));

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

// Net worth data handling
let nwData = LS.get('networth', []);
const nwDate = document.getElementById('nw-date');
const nwValue = document.getElementById('nw-value');
const addNwBtn = document.getElementById('add-nw');
const exportBtn = document.getElementById('export-csv');
const nwChange = document.getElementById('nw-change');

function saveNw(){ LS.set('networth', nwData); }

function formatCurrency(n){ return Number(n).toLocaleString(undefined,{style:'currency',currency:'USD'}); }

function updateNwStats(){
  if(nwData.length<1){ nwChange.textContent = 'No data'; return }
  const last = nwData[nwData.length-1].value;
  if(nwData.length<2){ const txt = `${formatCurrency(last)} — no previous point`; nwChange.textContent = txt; return }
  const prev = nwData[nwData.length-2].value;
  const pct = ((last - prev)/Math.abs(prev||1))*100;
  const sign = pct>=0?'+':'';
  const txt = `${formatCurrency(last)} (${sign}${pct.toFixed(2)}% from last)`;
  nwChange.textContent = txt;
}

// Chart.js setup
let nwChart = null;

function initChart() {
  const canvas = document.getElementById('nw-chart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  nwChart = new Chart(ctx, {
    type: 'line',
    data: { 
      labels: nwData.map(d=>d.date), 
      datasets:[{
        label:'Net Worth',
        data:nwData.map(d=>d.value),
        borderColor:'rgba(30,120,255,0.9)',
        backgroundColor:'rgba(30,120,255,0.12)',
        tension:0.25,
        pointRadius:5,
        borderWidth: 2
      }] 
    },
    options: {
      responsive:true,
      maintainAspectRatio:false,
      scales:{
        x:{ticks:{maxRotation:0}},
        y:{beginAtZero:false}
      },
      plugins: {legend:{display:false}},
      elements: {point:{radius:5}}
    }
  });
  
  updateNwStats();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChart);
} else {
  initChart();
}

function refreshChart(){
  if (!nwChart) {
    initChart();
    return;
  }
  nwChart.data.labels = nwData.map(d=>d.date);
  nwChart.data.datasets[0].data = nwData.map(d=>d.value);
  nwChart.update();
  try{ nwChart.resize(); }catch(e){}
  updateNwStats();
}

addNwBtn.addEventListener('click', ()=>{
  const date = nwDate.value || new Date().toISOString().slice(0,10);
  const val = parseFloat(nwValue.value);
  if(isNaN(val)){ alert('Enter a valid number for net worth'); return }
  nwData.push({date, value: val});
  saveNw();
  refreshChart();
  nwValue.value='';
  nwDate.value='';
});

exportBtn.addEventListener('click', ()=>{
  // Create CSV string
  const headers = ['date','net_worth'];
  const rows = nwData.map(d=>`${d.date},${d.value}`);
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'networth.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// DASHBOARD charts (read-only) - only initialize if dashboard elements exist
function initDashboardCharts(){
  const pieEl = document.getElementById('goals-pie-chart');
  if(pieEl){
    const pieCtx = pieEl.getContext('2d');
    window.goalsPie = new Chart(pieCtx, {
      type: 'pie',
      data: { labels: [], datasets:[{data:[40,35,25],backgroundColor:['#1e78ff','#00c2ff','#57e389'],borderWidth:0}] },
      options: {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{enabled:false}}}
    });
  }
}

// initialize immediately in case DOM is already parsed
try{ initDashboardCharts(); }catch(e){ document.addEventListener('DOMContentLoaded', ()=> initDashboardCharts()); }

// Net Worth Blur Toggle
const revealCheckbox = document.getElementById('reveal-nw');
const nwContent = document.getElementById('nw-content');

if(revealCheckbox && nwContent){
  // Load saved state (default: blurred/unchecked)
  const isRevealed = LS.get('nw_revealed', false);
  revealCheckbox.checked = isRevealed;
  if(!isRevealed){
    nwContent.classList.add('blurred');
  }
  
  // Toggle blur on checkbox change
  revealCheckbox.addEventListener('change', (e) => {
    const revealed = e.target.checked;
    LS.set('nw_revealed', revealed);
    if(revealed){
      nwContent.classList.remove('blurred');
    } else {
      nwContent.classList.add('blurred');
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

// Dark Mode Toggle
const darkModeToggle = document.getElementById('dark-mode-toggle');
if (darkModeToggle) {
  // Load saved dark mode preference
  const isDarkMode = LS.get('dark_mode', false);
  if (isDarkMode) {
    document.body.classList.add('dark-mode');
    darkModeToggle.textContent = '☀️ Toggle Light Mode';
  }
  
  // Toggle dark mode on button click
  darkModeToggle.addEventListener('click', () => {
    const isCurrentlyDark = document.body.classList.toggle('dark-mode');
    LS.set('dark_mode', isCurrentlyDark);
    
    // Update button text
    if (isCurrentlyDark) {
      darkModeToggle.textContent = '☀️ Toggle Light Mode';
    } else {
      darkModeToggle.textContent = '🌙 Toggle Dark Mode';
    }
  });
}

// Done
console.log('Reflection dashboard loaded');
