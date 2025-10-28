# 🔧 Fix "Unknown" and "General" Therapist Names

## Quick Fix (Run in Browser Console)

Open your browser console (F12) and run this:

```javascript
// Force clear and reinitialize
localStorage.removeItem('db_initialized');
localStorage.removeItem('selected_therapist');
window.location.reload();
```

Then wait 5 seconds and check the therapists page again!

---

## Advanced Fix (If Quick Fix Doesn't Work)

### Step 1: Check What's in Database

Run this in console:

```javascript
// Check therapists collection
const checkDB = async () => {
  const { collection, getDocs } = await import('firebase/firestore');
  const { db } = await import('./src/lib/firebase/config');
  
  const therapistsRef = collection(db, 'therapist_ais');
  const snapshot = await getDocs(therapistsRef);
  
  console.log(`Found ${snapshot.size} therapists:`);
  snapshot.forEach(doc => {
    console.log(`${doc.id}:`, doc.data());
  });
};

checkDB();
```

### Step 2: Force Reinitialize Properly

If the data is missing or wrong, run:

```javascript
// Force complete reinitialize
const forceInit = async () => {
  const { initializeExtendedDatabase } = await import('./src/lib/firebase/init-extended-db');
  
  console.log('🔄 Force reinitializing...');
  await initializeExtendedDatabase();
  console.log('✅ Done! Refresh the page.');
};

forceInit();
```

---

## Manual Database Check (Firebase Console)

1. Go to https://console.firebase.google.com/
2. Select project: `aura-plus-3df90`
3. Click "Firestore Database"
4. Look for collection: `therapist_ais`
5. Should have 4 documents:
   - `general-therapist` → Dr. Aura
   - `cbt-specialist` → Dr. Cognitive
   - `mindfulness-coach` → Serenity
   - `relationship-counselor` → Dr. Connect

If missing, the collection wasn't created properly.

---

## Alternative: Run Initialization Page

Visit: `http://localhost:3000/admin/init-db`

Click: "🚀 Initialize Extended Database"

---

## What Should You See After Fix

### Browser Console:
```
🚀 Auto-initializing database...
Initializing therapist_ais collection...
  ✓ Created AI therapist: Dr. Aura (general-therapist)
  ✓ Created AI therapist: Dr. Cognitive (cbt-specialist)
  ✓ Created AI therapist: Serenity (mindfulness-coach)
  ✓ Created AI therapist: Dr. Connect (relationship-counselor)
✓ Successfully created 4 AI therapists
✅ Database initialized successfully!
```

### Then when you navigate to therapists:
```
Fetched therapists: Array(4)
  0: {ai_id: "general-therapist", ai_name: "Dr. Aura", specialty: "General Mental Health", ...}
  1: {ai_id: "cbt-specialist", ai_name: "Dr. Cognitive", specialty: "Cognitive Behavioral Therapy", ...}
  2: {ai_id: "mindfulness-coach", ai_name: "Serenity", specialty: "Mindfulness & Meditation", ...}
  3: {ai_id: "relationship-counselor", ai_name: "Dr. Connect", specialty: "Relationships & Communication", ...}
```

### AI Therapists Page Should Show:
- **Dr. Aura** - General Mental Health
- **Dr. Cognitive** - Cognitive Behavioral Therapy
- **Serenity** - Mindfulness & Meditation
- **Dr. Connect** - Relationships & Communication

---

## If Still Showing "Unknown" and "General"

### Possible Causes:

1. **Database not initialized**
   - Solution: Run localStorage.clear() and reload

2. **Wrong field names**
   - Check console log of fetched data
   - Should show `ai_name` and `specialty` fields

3. **Data not in Firestore**
   - Check Firebase Console manually
   - Re-run initialization

4. **Timing issue**
   - Data might still be loading
   - Wait a few seconds and refresh

---

## Debugging Steps

### 1. Check localStorage
```javascript
console.log('DB Initialized:', localStorage.getItem('db_initialized'));
console.log('Selected Therapist:', localStorage.getItem('selected_therapist'));
```

### 2. Check if data is being fetched
Go to Network tab in DevTools, reload page, look for Firestore requests.

### 3. Check component state
In React DevTools, find TherapistSelection component and check `therapists` state.

### 4. Check console errors
Look for any red errors in console that might indicate fetch failures.

---

## Nuclear Option (Complete Reset)

```javascript
// This will completely reset everything
localStorage.clear();
sessionStorage.clear();

// Then refresh
window.location.reload();
```

After page loads, you should see the initialization logs and data should be there.

---

## Expected Result

After the fix, you should see:
- ✅ **4 therapist cards** with proper names
- ✅ **Dr. Aura** instead of "Unknown"
- ✅ **"General Mental Health"** instead of "General"
- ✅ All personality traits and descriptions visible

---

**Try the Quick Fix first!** If that doesn't work, move to advanced fixes.

