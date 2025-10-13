// Quote array
const QUOTES = [
 "We do not rise to the level of our goals. We fall to the level of our systems. -James Clear",
 "Ask yourself: Who is the type of person who could get the kind of outcome I want? -James Clear",
 "You can walk on water and your haters will say it's because you can't swim. - David Goggins"
];

// Helpers for localStorage
const LS = {
  get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(e){ return fallback } },
  set(key, val){ try{ localStorage.setItem(key, JSON.stringify(val)) }catch(e){} }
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
  nowEl.textContent = now.toLocaleString([], {hour: '2-digit', minute: '2-digit'});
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
  tabContents.forEach(c => c.classList.toggle('active', c.id === name));
  LS.set('activeTab', name);
}

tabs.forEach(t => t.addEventListener('click', ()=> setActiveTab(t.dataset.tab)));
setActiveTab(LS.get('activeTab','dashboard'));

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

// Goals Pie Chart (simplified placeholder)
function initGoalsPieChart(){
  const pieEl = document.getElementById('goals-pie-chart');
  if(pieEl && typeof Chart !== 'undefined'){
    const pieCtx = pieEl.getContext('2d');
    new Chart(pieCtx, {
      type: 'pie',
      data: { 
        labels: [], 
        datasets:[{
          data:[40,35,25],
          backgroundColor:['#1e78ff','#00c2ff','#57e389'],
          borderWidth:0
        }] 
      },
      options: {
        responsive:true,
        maintainAspectRatio:false,
        plugins:{legend:{display:false},tooltip:{enabled:false}}
      }
    });
  }
}

// Initialize pie chart when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGoalsPieChart);
} else {
  initGoalsPieChart();
}

// Accessibility: keyboard tabs
tabs.forEach((t,i)=> t.addEventListener('keydown', (e)=>{ 
  if(e.key==='ArrowRight') tabs[(i+1)%tabs.length].focus(); 
  if(e.key==='ArrowLeft') tabs[(i-1+tabs.length)%tabs.length].focus(); 
}));

// Smooth tab switching
Array.from(document.querySelectorAll('.tab')).forEach(el=> 
  el.addEventListener('click', ()=> document.querySelector('main').scrollIntoView({behavior:'smooth'}))
);

console.log('Dashboard loaded');
