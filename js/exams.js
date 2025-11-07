// exams.js - Exam management system for sidebar and planner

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

// Add Exam Popup (from planner settings)
const addExamMenu = document.getElementById('add-exam-menu');
const addExamPopup = document.getElementById('add-exam-popup');
const addExamName = document.getElementById('add-exam-name');
const addExamStart = document.getElementById('add-exam-start');
const addExamEnd = document.getElementById('add-exam-end');
const addExamConfirm = document.getElementById('add-exam-confirm');
const addExamCancel = document.getElementById('add-exam-cancel');

if (addExamMenu && addExamPopup) {
  addExamMenu.addEventListener('click', () => {
    const plannerSettingsDropdown = document.getElementById('planner-settings-dropdown');
    if (plannerSettingsDropdown) plannerSettingsDropdown.style.display = 'none';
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

// Load exams on page load
loadExams();

console.log('Exams management loaded');
