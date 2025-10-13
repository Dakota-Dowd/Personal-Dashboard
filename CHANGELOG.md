# Dashboard Update - October 12, 2025

## Navigation Changes
**Removed Tabs:**
- Spiritual
- Physical
- Professional
- Social
- Financial

**New Tabs:**
1. **Dashboard** (default, bold text) - Fully implemented
2. **Day** - Empty placeholder for future content
3. **Week** - Empty placeholder for future content
4. **Quarter** - Empty placeholder for future content

## Dashboard Restructure
The Dashboard tab now has a **vertical layout** (top to bottom):

### 1. Net Worth Tracker (Full Width)
- **Moved from:** Old Financial tab
- **Location:** Top of Dashboard
- **Features:**
  - Date input
  - Net Worth input ($)
  - "Add Data Point" button
  - Line graph visualization
  - Percentage change display
  - "Export to CSV" button
  - **NEW: Hide/Reveal Toggle**
    - Checkbox with "Reveal Net Worth" label (label on LEFT of checkbox)
    - Located in top-right corner, aligned with heading
    - Default state: **BLURRED** (hidden)
    - When unchecked: Net Worth content is blurred and non-interactive
    - When checked: Net Worth is fully visible and functional
    - State saves to localStorage

### 2. Goals Pie Chart (Full Width)
- **Moved from:** Side-by-side with Net Worth
- **Location:** Below Net Worth Tracker
- **Features:**
  - Placeholder pie chart (40/35/25 split)
  - No labels (design choice)
  - Full width card

### 3. Google Sheet Embed (Full Width)
- **Location:** Bottom of Dashboard
- **Features:**
  - Embedded Google Sheet iframe
  - Same as before, now full width

## Technical Changes
- Removed duplicate CSS "Dashboard specific layout" section
- Removed references to `dash-nw-chart` (old read-only chart)
- Updated chart height for main Net Worth chart: 180px → 240px
- Added `.nw-content.blurred` CSS class with `filter: blur(8px)`
- Added blur toggle JavaScript with localStorage persistence
- Removed budget-related code from old Financial tab (elements don't exist in new layout)
- Cleaned up unused goal section auto-save code

## What's Next
The **Day**, **Week**, and **Quarter** tabs are ready for content implementation when needed.
