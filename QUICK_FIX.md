# 🔧 Quick Fix Guide

## If Resources/Therapists Don't Show Up

### Option 1: Force Re-initialization (Easiest)

**In Browser Console (F12):**
```javascript
localStorage.removeItem('db_initialized');
window.location.reload();
```

### Option 2: Manual Check

**Open Browser Console and run:**
```javascript
// Check if collections exist
const db = firebase.firestore();

// Check therapists
db.collection('therapist_ais').get().then(snap => {
  console.log('Therapists:', snap.size);
});

// Check resources
db.collection('mental_health_resources').get().then(snap => {
  console.log('Resources:', snap.size);
});
```

### Option 3: Visit Admin Page

Go to: `http://localhost:3000/admin/init-db`
Click: "Initialize Extended Database"

---

## Current Fixes Applied

✅ **Removed `where` clauses** - Queries now fetch all documents without filtering
✅ **Added null checks** - Components won't crash on missing data
✅ **Better error messages** - Shows "Refresh Page" button
✅ **Console logging** - Check browser console for "Fetched therapists/resources"

---

## What to Check

### 1. Browser Console
Look for:
```
🚀 Auto-initializing database...
✅ Database initialized successfully!
Fetched therapists: [...]
Fetched resources: [...]
```

### 2. Firebase Console
Visit: https://console.firebase.google.com/project/aura-plus-3df90/firestore

Check collections:
- `therapist_ais` (should have 4 documents)
- `mental_health_resources` (should have 6 documents)
- `subscription_plans` (should have 3 documents)

---

## Firebase Index (Optional - For Performance)

The warning about Firebase index is **not critical**. The app uses a fallback query.

But if you want to create it:
1. Click the link in the console error
2. Or visit Firebase Console → Firestore → Indexes
3. Create composite index: `sessions` collection with:
   - `user_id` (Ascending)
   - `created_at` (Descending)

---

## Emergency Reset

If nothing works:

1. **Clear localStorage:**
   ```javascript
   localStorage.clear();
   ```

2. **Clear browser cache** (Ctrl + Shift + Delete)

3. **Restart dev server:**
   ```bash
   # Stop (Ctrl+C) then:
   npm run dev
   ```

4. **Hard refresh:** Ctrl + Shift + R

---

## Expected Behavior After Fix

✅ AI Therapists page shows 4 therapists
✅ Resources page shows 6+ resources
✅ No console errors about undefined
✅ Can navigate all sections smoothly

---

## Still Having Issues?

Check console for:
- Any Firestore permission errors
- Network errors
- API key issues

Make sure:
- Firebase config in `.env.local` is correct
- Internet connection is stable
- Dev server is running

