# Database Setup Guide

## Quick Start

Follow these steps to set up the extended database for your Aura Plus application.

## ✅ Step 1: Verify Firebase Connection

Your Firebase is already configured. Verify your `.env.local` has these variables:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

## ✅ Step 2: Install Dependencies (Already Done)

Your project already has all required dependencies:
- `firebase` ✅
- `@types/node` ✅

## ✅ Step 3: Initialize Extended Database

### Option A: Use the Admin UI (Recommended)

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to the initialization page:
   ```
   http://localhost:3000/admin/init-db
   ```

3. Click the "🚀 Initialize Extended Database" button

4. Watch the progress and verify the results

### Option B: Use the Script Directly

Create a script file `scripts/init-db.js`:

```javascript
const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');

// Your Firebase config
const firebaseConfig = {
  // ... copy from .env.local
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Run initialization
require('../src/lib/firebase/init-extended-db').initializeExtendedDatabase();
```

Then run:
```bash
node scripts/init-db.js
```

## ✅ Step 4: Verify in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `aura-plus-3df90`
3. Navigate to Firestore Database
4. Verify these new collections exist:
   - ✅ `subscription_plans` (3 documents)
   - ✅ `therapist_ais` (4 documents)
   - ✅ `mental_health_resources` (6 documents)

## ✅ Step 5: Verify Existing Data is Preserved

Check that your existing collections are untouched:
- ✅ `users` - All user data intact
- ✅ `sessions` - All session data intact

## What Gets Created

### Subscription Plans (3 documents)

| Plan | Price | Sessions | Duration |
|------|-------|----------|----------|
| Free | $0 | 3/month | 10 min |
| Plus | $12 | 8/month | 20 min |
| Pro | $20 | 20/month | 30 min |

### Therapist AIs (4 documents)

1. **Dr. Aura** - General Mental Health
2. **Dr. Cognitive** - Cognitive Behavioral Therapy
3. **Serenity** - Mindfulness & Meditation
4. **Dr. Connect** - Relationships & Communication

### Mental Health Resources (6 documents)

1. 4-7-8 Breathing Technique
2. 988 Suicide & Crisis Lifeline
3. Introduction to Mindfulness Meditation
4. Understanding Cognitive Distortions
5. Sleep Hygiene Tips
6. Progressive Muscle Relaxation

## What Doesn't Get Created (Yet)

These collections will be created automatically as users interact with the app:

- `custom_therapist_profiles` - When users customize therapists
- `user_recommended_resources` - When AI recommends resources
- `overall_session_summaries` - Generated periodically

## Safety Features

✅ **Safe to run multiple times** - Won't duplicate or overwrite existing data

✅ **Preserves all existing data** - Your users and sessions are safe

✅ **Rollback friendly** - Can delete new collections if needed

## Troubleshooting

### Error: "DEEPGRAM_API_KEY is not defined"

This is expected and won't affect database initialization. The Deepgram key is for speech features, not database setup.

### Error: "Permission denied"

Make sure you're authenticated and have proper Firebase permissions:
1. Check Firebase Console security rules
2. Ensure you're logged in to the app
3. Verify your Firebase project settings

### Collections already exist

The script will skip initialization for existing collections and show:
```
✓ subscription_plans already has X documents. Skipping initialization.
```

This is normal and safe.

## Next Steps

After initialization:

1. **Review the schema:** Check `DATABASE_SCHEMA.md` for complete documentation

2. **Update security rules:** Apply the recommended Firestore security rules from `DATABASE_SCHEMA.md`

3. **Test the features:**
   - View subscription plans in Settings
   - Explore therapist AI profiles (coming soon)
   - Browse mental health resources (coming soon)

4. **Monitor usage:**
   - Check Firebase Console for database activity
   - Monitor document read/write counts
   - Set up billing alerts if needed

## Support & Documentation

- **Complete Schema:** See `DATABASE_SCHEMA.md`
- **TypeScript Types:** See `src/types/database.ts`
- **Initialization Code:** See `src/lib/firebase/init-extended-db.ts`
- **Admin UI:** See `src/app/admin/init-db/page.tsx`

## Rollback (If Needed)

If you need to remove the new collections:

1. Go to Firebase Console
2. Navigate to Firestore Database
3. Delete these collections:
   - `subscription_plans`
   - `therapist_ais`
   - `mental_health_resources`

Your `users` and `sessions` collections will remain untouched.

---

## Summary

✅ Your existing database is preserved

✅ New collections add powerful features

✅ Safe to run initialization

✅ Comprehensive documentation available

**Ready to initialize? Visit:** http://localhost:3000/admin/init-db

