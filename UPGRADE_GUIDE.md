# Upgrade Guide - New Features

## What's New?

1. ✅ **Fixed New Note Button** - Now properly creates and opens notes
2. 🎨 **Notebook Icon Customization** - 13 icons & 10 colors to choose from
3. 🌙 **Dark Mode** - Full dark theme support

## How to Update Your Installation

### If You're Using Docker (Recommended):

```bash
# 1. Stop the current containers
docker-compose down

# 2. Rebuild with new code
docker-compose up -d --build

# 3. That's it! The app will restart with new features
```

### If You're Running Manually:

#### Update Frontend:
```bash
cd frontend

# 1. Pull new dependencies (lodash.debounce was added)
npm install

# 2. Restart the dev server
npm run dev
```

#### Update Backend:
```bash
cd backend

# No new dependencies needed
# Just restart the server if it's running
npm run dev
```

## Verifying the Update

After updating, verify these features work:

1. **New Note Button**
   - Click "New Note" in sidebar
   - Should create a note and open the editor

2. **Notebook Icons**
   - Click "+" next to Notebooks
   - Create a new notebook
   - You should see icon and color pickers
   - Right-click any notebook to edit its icon/color

3. **Dark Mode**
   - Look for Moon/Sun icon in sidebar header
   - Click to toggle dark mode
   - Entire app should change theme
   - Refresh page - dark mode should persist

## No Database Migration Needed!

The `icon` and `color` fields already exist in the notebooks table from the original schema, so no database changes are required.

## Troubleshooting

### Issue: "Module not found: lodash.debounce"
**Solution:** Run `npm install` in the frontend directory

### Issue: New Note button still doesn't work
**Solution:**
1. Clear browser cache
2. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
3. Check browser console for errors

### Issue: Dark mode not working
**Solution:**
1. Check if tailwind.config.js has `darkMode: 'class'`
2. Clear localStorage and try again
3. Hard refresh the page

### Issue: Icons not showing in notebooks
**Solution:**
1. Make sure you're using the new SidebarNew component
2. Check that NotesPage imports from `'../components/Sidebar/SidebarNew'`
3. Verify lucide-react icons are installed

## Rolling Back (If Needed)

If you encounter issues and need to roll back:

### Docker:
```bash
# Use your previous Docker image
docker-compose down
# Revert code changes (git checkout or restore backup)
docker-compose up -d
```

### Manual:
```bash
# Frontend
cd frontend
git checkout HEAD~1 package.json  # Restore old package.json
npm install
npm run dev

# Backend (no changes needed, it should still work)
```

## New Dependencies Added

### Frontend:
- `lodash.debounce: ^4.0.8` - For debouncing auto-save in editor

All other dependencies remain the same!

## Configuration Changes

### tailwind.config.js
Added `darkMode: 'class'` to enable class-based dark mode.

### New Files:
- `frontend/src/store/themeStore.js` - Theme state management
- `frontend/src/components/Sidebar/SidebarNew.jsx` - Enhanced sidebar

## Performance Impact

**Minimal to none:**
- Dark mode: CSS-only, no performance impact
- Icon customization: Adds ~5KB for icon components
- Auto-save debouncing: Actually improves performance

## Browser Compatibility

All features work on:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Dark mode uses standard CSS and localStorage - fully compatible.

## Next Steps

After updating:
1. Try creating a new note
2. Customize your notebook icons/colors
3. Toggle dark mode
4. Enjoy your enhanced note-taking app!

## Support

Found a bug? Check:
1. Browser console for errors
2. Network tab for failed API calls
3. README.md for detailed documentation

---

**Happy note-taking with your new features!** 🎉
