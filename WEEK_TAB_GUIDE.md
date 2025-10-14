# Week Tab - Complete Feature Guide

## ✅ What's Been Added

### Clear Week Button
- **Location:** Top of Week tab (bright blue button)
- **Function:** Clears ALL checkboxes and text areas in the Week tab
- **Safety:** Shows confirmation dialog before clearing
- **Effect:** Resets the entire week - fresh start!

### Section 1: Weekly Checklist (Top Card)

**4 Checkboxes:**
1. ☐ Quarterly goal progress check
2. ☐ Reviewed calendar
3. ☐ Tasks updated
4. ☐ Financial check-in

**Special Feature:**
- After the first checkbox, there's a text area: **"How did this week go?"**
- Always visible (not hidden by checkbox state)
- You can write notes first, then check the box when done
- Or check the box first, then write notes - your choice!

### Section 2: Structured Planning (Middle Card)

**Homework Textarea:**
- Label: "Homework due this week:"
- Medium-sized area
- Perfect for bullet lists
- Example use:
  ```
  • Math assignment due Friday
  • Project presentation on Wednesday
  • Reading chapters 5-7
  ```

### Section 3: Free-form Reflection (Bottom Card)

**Reflection Textarea:**
- Label: "Weekly reflection notes:"
- Large area for longer writing
- Great for:
  - What went well this week?
  - What could be improved?
  - Key learnings and insights
  - Goals for next week

## 🔄 Auto-Save Features

### Everything Saves Automatically:
- **Checkboxes** - Save immediately when clicked
- **Text areas** - Save as you type (with slight delay)
- **Data persists** - Reopening the dashboard shows your data

### localStorage Keys:
- `week_quarterly_check` - Quarterly progress checkbox
- `week_calendar_check` - Calendar reviewed checkbox
- `week_tasks_check` - Tasks updated checkbox
- `week_financial_check` - Financial check-in checkbox
- `week_quarterly_notes` - "How did this week go?" notes
- `week_homework` - Homework list
- `week_reflection` - Reflection notes

## 📝 How to Use

### Weekly Review Process:
1. **Open the Week tab**
2. **Go through the checklist:**
   - Review your quarterly goals → Write notes → Check box
   - Check your calendar → Check box
   - Update your task list → Check box
   - Do financial check-in → Check box
3. **Fill in homework** for the upcoming week
4. **Write reflection** on the past week
5. **Everything auto-saves** as you work

### At End of Week:
1. Click **"Clear Week"** button
2. Confirm the clear action
3. Start fresh for next week!

## 💡 Tips

**Weekly Routine:**
- Set a specific day/time each week (e.g., Sunday evening)
- Go through the checklist systematically
- Use the reflection area for honest self-assessment

**Homework Section:**
- Use bullet points for clarity
- Include due dates
- Add priorities if needed

**Reflection Notes:**
- Be honest and specific
- Note both wins and areas to improve
- Set 1-3 goals for next week

**Don't Clear Too Soon:**
- Keep the week's data until you've reviewed it
- Consider taking a screenshot before clearing
- Or copy important insights to your Google Sheet

## 🎨 Styling

All sections match your dashboard's Apple-inspired design:
- ✅ Blue shadows on cards
- ✅ Rounded corners (14px border-radius)
- ✅ Consistent spacing
- ✅ Clear button has blue shadow effect on hover

## 🔧 Troubleshooting

**Data not saving?**
- Make sure you're using the same browser
- Check browser console (F12) for errors
- localStorage is per-browser - data won't sync across browsers

**Clear button does nothing?**
- Check browser console for errors
- Try refreshing the page
- Verify the button has the correct ID: `clear-week`

**Checkboxes not checking?**
- Make sure the checkbox has the `data-key` attribute
- Check console for JavaScript errors
- Try clearing browser cache

**Want to manually clear data?**
Open browser console (F12) and run:
```javascript
localStorage.removeItem('week_quarterly_check');
localStorage.removeItem('week_calendar_check');
localStorage.removeItem('week_tasks_check');
localStorage.removeItem('week_financial_check');
localStorage.removeItem('week_quarterly_notes');
localStorage.removeItem('week_homework');
localStorage.removeItem('week_reflection');
```

## 🚀 Future Enhancements

Potential additions you might want:
- Export week data to PDF
- Archive past weeks instead of clearing
- Week-over-week comparison
- Habit streaks (consecutive weeks completed)
- Weekly goals vs. achievements

Let me know if you want any of these features added!
