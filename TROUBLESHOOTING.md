# Troubleshooting: New Note Button Not Working

## Quick Fix Steps

### Step 1: Check if Frontend is Running
Open your browser console (F12) and check for errors when you click "New Note"

### Step 2: Hard Refresh
1. Press `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
2. This clears the cache and reloads the latest code

### Step 3: Verify Dependencies
```bash
cd frontend
npm install
```

This ensures `lodash.debounce` is installed.

### Step 4: Restart Development Server
```bash
# Stop the frontend server (Ctrl+C)
# Then restart:
cd frontend
npm run dev
```

### Step 5: Check Console for Errors
Open browser DevTools (F12) and look at:
- **Console tab** - Any red errors?
- **Network tab** - Does clicking create a POST request to `/api/notes`?

## Common Issues

### Issue: "Cannot read property 'addNote' of undefined"
**Fix:** The notesStore isn't initialized properly
```bash
cd frontend
rm -rf node_modules
npm install
npm run dev
```

### Issue: Button click does nothing at all
**Possible causes:**
1. JavaScript not loaded (check Network tab)
2. Event handler not attached (check Console for errors)
3. Old cached version (hard refresh)

### Issue: "Failed to create note" in console
**Fix:** Backend not running or database issue
```bash
# Check if backend is running
curl http://localhost:5000/api/health

# If not, start it:
cd backend
npm run dev
```

## Debug Mode

Add this temporary console.log to verify the function is being called:

1. Open `frontend/src/components/Sidebar/SidebarNew.jsx`
2. Find the New Note button (line ~199)
3. Change:
```jsx
<button
  onClick={() => onCreateNote && onCreateNote(null)}
```

To:
```jsx
<button
  onClick={() => {
    console.log('New Note clicked!', onCreateNote);
    onCreateNote && onCreateNote(null);
  }}
```

4. Click the button and check browser console
5. You should see: "New Note clicked!" with a function

If you see `onCreateNote: undefined`, the function isn't being passed from NotesPage.

## Still Not Working?

### Check File Imports
Verify `NotesPage.jsx` imports the correct Sidebar:

```jsx
// Should be:
import Sidebar from '../components/Sidebar/SidebarNew';

// NOT:
import Sidebar from '../components/Sidebar/Sidebar';
```

### Nuclear Option: Clear Everything
```bash
# Frontend
cd frontend
rm -rf node_modules dist .vite
npm install
npm run dev

# In browser:
# 1. Open DevTools (F12)
# 2. Application tab > Storage > Clear site data
# 3. Hard refresh (Ctrl+Shift+R)
```

## What Should Happen

When you click "New Note":
1. Console: "New Note clicked!" (if you added the debug)
2. Network tab: POST request to `http://localhost:5000/api/notes`
3. Browser URL changes to `/note/[new-id]`
4. Editor opens with "Untitled" note

## Check Backend Response

If the button clicks but nothing happens:

```bash
# Test backend directly
curl -X POST http://localhost:5000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"title":"Test","content":"","notebook_id":null}'
```

Replace `YOUR_TOKEN` with the token from localStorage (check Application > Local Storage > auth-storage).

---

**Need more help?** Share the error messages from the browser console!
