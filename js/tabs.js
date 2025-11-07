// tabs.js - Day, Week, and Quarter tab functionality

// ===== QUARTER TAB =====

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

// ===== WEEK TAB =====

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
        'week_cleanup_email',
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
        'week_dream',
        'week_notes'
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

// ===== DAY TAB =====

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

// Reflections autosave (if needed for any tab)
const reflections = document.getElementById('reflections');
if (reflections) {
  reflections.value = LS.get('weekly_reflections','');
  reflections.addEventListener('input', e=> LS.set('weekly_reflections', e.target.value));
}

console.log('Tabs (Day/Week/Quarter) loaded');
