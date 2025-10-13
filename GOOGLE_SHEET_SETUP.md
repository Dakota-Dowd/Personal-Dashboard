# Google Sheet Setup for Net Worth Tracker

## Step 1: Create a Google Sheet

1. Go to https://sheets.google.com
2. Click "+ Blank" to create a new spreadsheet
3. Name it "Net Worth Tracker" (or whatever you prefer)

## Step 2: Set Up Your Columns

In your new sheet:
- **Cell A1**: Type "Date"
- **Cell B1**: Type "Net Worth"
- **Row 2 onwards**: Start adding your data
  - Column A: Dates (e.g., 10/1/2024, 10/15/2024, etc.)
  - Column B: Your net worth values (e.g., 50000, 52000, etc.)

### Optional: Add a Chart
1. Select your data (highlight columns A and B)
2. Click Insert > Chart
3. Choose "Line chart"
4. The chart will appear in the sheet and you can resize/move it

## Step 3: Get Your Sheet ID

Look at the URL of your Google Sheet. It looks like:
```
https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j/edit#gid=0
```

The Sheet ID is the long string between `/d/` and `/edit`:
```
1a2b3c4d5e6f7g8h9i0j
```

Copy this ID!

## Step 4: Share Your Sheet

1. Click the **Share** button (top-right corner)
2. Click "Change to anyone with the link"
3. Set to **"Anyone with the link can EDIT"** (important - you need edit access)
4. Click "Copy link" (optional - just for your reference)
5. Click "Done"

## Step 5: Update Your Dashboard

1. Open `index.html` in a text editor (VS Code, Notepad++, etc.)
2. Find this line (around line 43):
   ```html
   src="https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit?usp=sharing&rm=minimal"
   ```
3. Replace `YOUR_SHEET_ID` with your actual Sheet ID from Step 3
4. Save the file

## Step 6: Test It!

1. Double-click `index.html` to open your dashboard
2. Check the "Reveal Net Worth" checkbox
3. You should see your Google Sheet embedded
4. Click into it and try editing - changes save automatically!

## Tips

- **Charts**: You can add a chart directly in the Google Sheet and it will show in the embed
- **Multiple Sheets**: You can create multiple tabs in one Google Sheet (e.g., "Net Worth", "Budget", "Goals")
- **Formatting**: Format cells in Google Sheets (currency, dates, colors) and it will show in the embed
- **Private**: Since you're accessing it via your Google account, it's as secure as Google Sheets
- **Mobile**: Works on mobile too if you decide to view it on your phone later

## Alternative: Use Google Docs

If you prefer a document format instead of a spreadsheet:

1. Create a Google Doc instead
2. Get the Doc ID from the URL (same process)
3. Use this embed code instead:
   ```html
   <iframe 
     src="https://docs.google.com/document/d/YOUR_DOC_ID/edit?usp=sharing&rm=minimal" 
     style="width:100%;height:600px;border:1px solid #e5e7eb;border-radius:10px;"
     frameborder="0">
   </iframe>
   ```

## Troubleshooting

**Can't edit the sheet?** 
- Make sure you set sharing to "Anyone with the link can EDIT"

**Sheet doesn't load?**
- Check that your Sheet ID is correct
- Make sure you're logged into Google in your browser

**Want to blur other sections too?**
- You can add the same reveal toggle to the Goals or Notes sections
- Just copy the HTML structure and JavaScript from the Net Worth section
