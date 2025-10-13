# How to Make Your Google Sheet Editable in Your Dashboard

## The Problem
The URL you have is a **published/read-only** version:
```
https://docs.google.com/spreadsheets/d/e/2PACX-1vT21b.../pubhtml
```
Notice the `/e/2PACX...` part - that's a published view, not the editable sheet.

## The Solution - Get the Editable URL

### Step 1: Open Your Google Sheet
1. Go to https://sheets.google.com
2. Open the sheet you want to embed

### Step 2: Get the Real Sheet ID
Look at the URL in your browser. It should look like:
```
https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7/edit#gid=0
```

The Sheet ID is the long string between `/d/` and `/edit`:
```
1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7
```
**Copy this ID!**

### Step 3: Make Sure Sharing is Set Up
1. Click the **Share** button (top right)
2. Click "Change to anyone with the link"
3. Make sure it says **"Anyone with the link CAN EDIT"** (not just "view")
4. Click Done

### Step 4: Update Your HTML
1. Open `index.html` in VS Code or a text editor
2. Find the iframe line (around line 73):
   ```html
   <iframe src="https://docs.google.com/spreadsheets/d/e/2PACX-1vT21b...
   ```

3. Replace the entire `src=` with:
   ```html
   <iframe src="https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID_HERE/edit?rm=minimal&embedded=true"
   ```

4. Replace `YOUR_SHEET_ID_HERE` with the Sheet ID you copied in Step 2

### Example:
If your Sheet ID is `1a2b3c4d5e6f7g8h9i0j`, the full iframe should be:
```html
<iframe 
  src="https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j/edit?rm=minimal&embedded=true" 
  style="width:100%;height:500px;border:1px solid #e5e7eb;border-radius:12px;"
  frameborder="0">
</iframe>
```

### Step 5: Save and Test
1. Save `index.html`
2. Refresh your dashboard (Ctrl + Shift + R)
3. **You should now be able to click into the sheet and type!**

## Troubleshooting

**Still can't edit?**
- Make sure you're logged into Google in your browser
- Check that sharing is set to "Anyone can EDIT" (not just view)
- Try opening the sheet directly in a new tab to verify you can edit it

**Sheet says "Sign in required"?**
- You need to be logged into Google in that browser
- If you don't want to log in, the sheet will stay read-only
- Consider using the input boxes at the top of your dashboard instead

**Don't see the sheet at all?**
- Check that the Sheet ID is correct
- Make sure the sheet is shared properly

## Alternative: Use the Input Boxes Instead

If you prefer not to deal with Google Sheets authentication, you can just use the **input boxes at the top of your Net Worth Tracker** section:

1. Check "Reveal Net Worth"
2. Enter date and amount
3. Click "Add Data Point"
4. Chart updates instantly!

This data saves to localStorage (no Google account needed), and you can always export to CSV and manually upload to your Google Sheet if you want a backup.

## Best of Both Worlds

Many users prefer this setup:
- **Input boxes** for quick daily tracking (local, instant)
- **Google Sheet** for long-term storage and backup (cloud, accessible anywhere)
- Manually copy data from CSV export to Sheet once a month

Let me know which approach you prefer!
