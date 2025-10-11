// Quote array placeholder (user will replace or we can set later)
const QUOTES = [
 "We do not rise to the level of our goals. We fall to the level of our systems. -James Clear",
 "Ask yourself: Who is the type of person who could get the kind of outcome I want? -James Clear",
 "You can walk on water and your haters will say it’s because you can’t swim. - David Goggins"
];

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
  const greet = hours < 12 ? 'Good morning' : (hours < 18 ? 'Good afternoon' : 'Good evening');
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

// Auto-save inputs
document.querySelectorAll('input[data-key]').forEach(input => {
  const key = input.dataset.key;
  const val = LS.get(key, '');
  if(val) input.value = val;
  input.addEventListener('input', e => LS.set(key, e.target.value));
});

// Reflections autosave
const reflections = document.getElementById('reflections');
reflections.value = LS.get('weekly_reflections','');
reflections.addEventListener('input', e=> LS.set('weekly_reflections', e.target.value));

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
  if(nwData.length<1){ nwChange.textContent = 'No data'; if(document.getElementById('dash-nw-change')) document.getElementById('dash-nw-change').textContent='No data'; return }
  const last = nwData[nwData.length-1].value;
  if(nwData.length<2){ const txt = `${formatCurrency(last)} — no previous point`; nwChange.textContent = txt; if(document.getElementById('dash-nw-change')) document.getElementById('dash-nw-change').textContent=txt; return }
  const prev = nwData[nwData.length-2].value;
  const pct = ((last - prev)/Math.abs(prev||1))*100;
  const sign = pct>=0?'+':'';
  const txt = `${formatCurrency(last)} (${sign}${pct.toFixed(2)}% from last)`;
  nwChange.textContent = txt;
  if(document.getElementById('dash-nw-change')) document.getElementById('dash-nw-change').textContent = txt;
}

// Chart.js setup
const ctx = document.getElementById('nw-chart').getContext('2d');
const nwChart = new Chart(ctx, {
  type: 'line',
  data: { labels: nwData.map(d=>d.date), datasets:[{label:'Net Worth',data:nwData.map(d=>d.value),borderColor:'rgba(30,120,255,0.9)',backgroundColor:'rgba(30,120,255,0.12)',tension:0.25,pointRadius:4}] },
  options: {responsive:true,maintainAspectRatio:false,scales:{x:{ticks:{maxRotation:0}},y:{beginAtZero:false}},
    plugins: {legend:{display:false}},
    elements: {point:{radius:4}}
  }
});

function refreshChart(){
  nwChart.data.labels = nwData.map(d=>d.date);
  nwChart.data.datasets[0].data = nwData.map(d=>d.value);
  // update and force a resize to keep canvas dimensions stable
  nwChart.update();
  try{ nwChart.resize(); }catch(e){}
  updateNwStats();
}
refreshChart();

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
  const dashCtxEl = document.getElementById('dash-nw-chart');
  if(dashCtxEl){
    const dashCtx = dashCtxEl.getContext('2d');
    window.dashNwChart = new Chart(dashCtx, {
      type: 'line',
      data: { labels: nwData.map(d=>d.date), datasets:[{label:'Net Worth',data:nwData.map(d=>d.value),borderColor:'rgba(30,120,255,0.9)',backgroundColor:'rgba(30,120,255,0.10)',tension:0.25,pointRadius:3}] },
      options: {responsive:true,maintainAspectRatio:false,scales:{x:{ticks:{maxRotation:0}},y:{beginAtZero:false}},plugins:{legend:{display:false}}}
    });
  }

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
  // update dashboard charts when main chart refreshes
const _origRefreshChart = refreshChart;
refreshChart = function(){
  _origRefreshChart();
  try{
    if(window.dashNwChart){
      window.dashNwChart.data.labels = nwData.map(d=>d.date);
      window.dashNwChart.data.datasets[0].data = nwData.map(d=>d.value);
      window.dashNwChart.update();
      try{ window.dashNwChart.resize(); }catch(e){}
    }
  }catch(e){console.warn('dash chart update failed', e)}
};

// initialize immediately in case DOM is already parsed
try{ initDashboardCharts(); }catch(e){ document.addEventListener('DOMContentLoaded', ()=> initDashboardCharts()); }

// Budget handling
const budgetGoal = document.getElementById('budget-goal');
const budgetSpent = document.getElementById('budget-spent');
const budgetFill = document.getElementById('budget-fill');
const budgetText = document.getElementById('budget-text');

function updateBudgetUI(){
  const goal = parseFloat(LS.get('budget_goal', 0))||0;
  const spent = parseFloat(LS.get('budget_spent',0))||0;
  const pct = goal>0 ? Math.min(100, (spent/goal)*100) : 0;
  budgetFill.style.width = pct + '%';
  budgetText.textContent = `${pct.toFixed(0)}% used — ${formatCurrency(spent)} / ${formatCurrency(goal)}`;
}

budgetGoal.value = LS.get('budget_goal','');
budgetSpent.value = LS.get('budget_spent','');
[budgetGoal, budgetSpent].forEach(el => el.addEventListener('input', e => { LS.set(el.id==='budget-goal' ? 'budget_goal' : 'budget_spent', e.target.value); updateBudgetUI(); }));
updateBudgetUI();

// Accessibility: keyboard tabs
tabs.forEach((t,i)=> t.addEventListener('keydown', (e)=>{ if(e.key==='ArrowRight') tabs[(i+1)%tabs.length].focus(); if(e.key==='ArrowLeft') tabs[(i-1+tabs.length)%tabs.length].focus(); }));

// Ensure first tab shown on mobile is spiritual (already defaulted)

// Save non-data inputs for goal sections
['spiritual','physical','professional','social'].forEach(section => {
  document.querySelectorAll(`#${section} input`).forEach(inp => {
    const key = inp.dataset.key;
    if(!key) return;
    const val = LS.get(key, '');
    if(val) inp.value = val;
    inp.addEventListener('input', e => LS.set(key, e.target.value));
  });
});

// Small UX: smooth tab switching visual cue
Array.from(document.querySelectorAll('.tab')).forEach(el=> el.addEventListener('click', ()=> document.querySelector('main').scrollIntoView({behavior:'smooth'})));

// Done
console.log('Reflection dashboard loaded');
