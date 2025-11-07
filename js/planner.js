// planner.js - Planner tab functionality with days, homework, and class management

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

console.log('Planner loaded');
