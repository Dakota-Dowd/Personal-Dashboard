// dashboard.js - Dashboard-specific features (Today's Assignments, LeetCode tracker)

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

console.log('Dashboard features loaded');
