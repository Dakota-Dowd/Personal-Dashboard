// main.js - Core app functionality (tabs, mode switching, clock, quotes, settings, auto-save)

// DOM elements
const nowEl = document.getElementById('now');
const greetEl = document.getElementById('greeting');
const quoteEl = document.getElementById('quote');
const tabs = Array.from(document.querySelectorAll('.tab'));
const tabContents = Array.from(document.querySelectorAll('.tab-content'));

// App Mode (personal | family) - defaults to personal on each reload
let currentMode = 'personal';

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
setInterval(updateClock, 30_000); 
updateClock();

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

// App Mode Toggle (in settings dropdown) - defaults to Personal Mode on reload
const appModeToggle = document.getElementById('app-mode-toggle');
if (appModeToggle) {
  appModeToggle.addEventListener('click', () => {
    const next = currentMode === 'personal' ? 'family' : 'personal';
    setMode(next);
  });
}

// Accessibility: keyboard tabs
tabs.forEach((t,i)=> t.addEventListener('keydown', (e)=>{ 
  if(e.key==='ArrowRight') tabs[(i+1)%tabs.length].focus(); 
  if(e.key==='ArrowLeft') tabs[(i-1+tabs.length)%tabs.length].focus(); 
}));

// Small UX: smooth tab switching visual cue
Array.from(document.querySelectorAll('.tab')).forEach(el=> 
  el.addEventListener('click', ()=> document.querySelector('main').scrollIntoView({behavior:'smooth'}))
);

console.log('Main app initialized');
