# JavaScript Module Organization

This folder contains the modularized JavaScript code for the personal website dashboard.

## File Structure

### Core Modules

1. **storage.js**
   - localStorage wrapper utility (`LS` object)
   - Shared state variables (`isClearing` flag)
   - Foundation for all other modules

2. **main.js**
   - Core app initialization
   - Tab navigation system
   - Clock and greeting display
   - Quote randomization
   - Dark mode toggle
   - App mode (Personal/Family) switching
   - Settings dropdown
   - Auto-save for inputs and textareas

### Feature Modules

3. **dashboard.js**
   - Today's Assignments display (from planner)
   - LeetCode tracker (increment/decrement counter)

4. **trackers.js**
   - Workout PR Tracker (Pull-up, Bench Press, Leg Press)
     - Chart.js integration
     - CSV import/export
     - Manual PR entry
   - Weight Tracker
     - Weight chart with Chart.js
     - Add weight entries
     - Export weight data
     - Privacy blur toggle

5. **tabs.js**
   - Quarter Tab: Quarterly goal setting with identity/behavior/outcome framework
   - Week Tab: Weekly checklist with clear button
   - Day Tab: Daily brain dump with collapsible section and clear button

6. **planner.js**
   - Dynamic day card generation (7-day or extended view)
   - Homework management with drag-and-drop reordering
   - Class assignment system
   - Exam toggle per day
   - Settings dropdown:
     - Extended view toggle
     - Add/remove classes
     - Add exam (integrates with exams.js)
   - Update button to remove past days

7. **exams.js**
   - Upcoming exams sidebar display
   - Add/edit/delete exam popups
   - Active exam highlighting
   - Date range management (open/close dates)

8. **budget.js**
   - Budget goal and spent tracking
   - Budget progress bar UI
   - Currency formatting

## Load Order

Files must be loaded in this specific order (defined in `index.html`):

```html
<script src="quotes.js"></script>
<script src="js/storage.js"></script>
<script src="js/main.js"></script>
<script src="js/dashboard.js"></script>
<script src="js/trackers.js"></script>
<script src="js/tabs.js"></script>
<script src="js/planner.js"></script>
<script src="js/exams.js"></script>
<script src="js/budget.js"></script>
<script src="script.js"></script>
```

## Dependencies

- **Chart.js** (loaded via CDN in index.html) - Required for trackers.js
- **quotes.js** (root level) - Required for main.js
- **storage.js** - Required by all other modules (provides `LS` object)

## Global Variables

Shared across modules:
- `LS` - localStorage wrapper (storage.js)
- `isClearing` - Flag to prevent auto-save during programmatic clearing (storage.js)
- `currentMode` - App mode state: 'personal' or 'family' (main.js)
- `loadTodaysAssignments()` - Function called by planner.js to refresh dashboard (dashboard.js)
- `loadExams()` - Function called by planner.js to refresh exams sidebar (exams.js)
- `initPlannerTab()` - Function called by exams.js and planner settings (planner.js)

## Code Agent Guidelines

When modifying functionality:

1. **Adding new dashboard features** → Edit `dashboard.js`
2. **Modifying workout/weight tracking** → Edit `trackers.js`
3. **Changing Day/Week/Quarter tabs** → Edit `tabs.js`
4. **Updating planner logic** → Edit `planner.js`
5. **Adjusting exam management** → Edit `exams.js`
6. **Modifying app-wide behavior** → Edit `main.js`
7. **Adding new storage keys** → Use `LS.get()` and `LS.set()` from storage.js

## Testing

After making changes:
1. Open `index.html` in a browser
2. Check browser console for any errors
3. Verify all modules load: "Reflection dashboard fully loaded - all modules initialized"
4. Test the specific feature you modified

## Benefits of This Organization

- **Modularity**: Each file has a clear, single responsibility
- **Maintainability**: Easy to find and modify specific functionality
- **Code Agent Friendly**: AI can quickly locate relevant code
- **Debugging**: Console logs indicate which module loaded
- **Scalability**: New features can be added as new modules
- **Reduced Conflicts**: Changes in one area don't affect others
