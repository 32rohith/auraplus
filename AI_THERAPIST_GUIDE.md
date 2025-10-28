# 🎭 AI Therapist Selection Guide

## How It Works

Your Aura Plus app now has **dynamic AI therapist personalities** that change how the AI responds to you!

---

## ✨ Features

### 1. **Select Your Therapist**
- Navigate to **"AI Therapists"** in the sidebar
- Choose from 4 unique personalities
- Each therapist has different traits and communication styles

### 2. **Dynamic System Prompts**
- Your selection **automatically updates** the AI's behavior
- The system prompt adapts to the therapist's:
  - Specialty (CBT, Mindfulness, etc.)
  - Personality traits
  - Communication style
  - Description

### 3. **Persistent Selection**
- Your choice is **saved in localStorage**
- Stays selected even after refresh
- Shows on home page: "Dr. Aura is ready"

---

## 🤖 Available Therapists

### 1. **Dr. Aura** (General Mental Health)
- **Personality:** Empathetic, patient, supportive, insightful
- **Style:** Warm and conversational
- **Best for:** General therapy, everyday challenges

### 2. **Dr. Cognitive** (CBT Specialist)
- **Personality:** Structured, analytical, encouraging, practical
- **Style:** Solution-focused
- **Best for:** Cognitive restructuring, thought patterns

### 3. **Serenity** (Mindfulness Coach)
- **Personality:** Calm, peaceful, gentle, present
- **Style:** Slow and soothing
- **Best for:** Meditation, stress reduction, mindfulness

### 4. **Dr. Connect** (Relationships)
- **Personality:** Understanding, balanced, diplomatic, wise
- **Style:** Balanced and thoughtful
- **Best for:** Relationship issues, communication

---

## 🔧 Technical Implementation

### How Selection Updates AI Behavior

**Before (Generic):**
```
"Embody a deeply compassionate, empathetic therapist..."
```

**After Selection (e.g., Dr. Cognitive):**
```
"You are Dr. Cognitive, an AI therapist specializing in Cognitive Behavioral Therapy. 
Your personality is structured, analytical, encouraging, practical, and your 
communication style is solution-focused. An AI therapist trained in CBT techniques 
for restructuring negative thought patterns. Provide brief, empathetic responses 
(2-3 lines) that reflect your unique therapeutic approach..."
```

### Code Flow

1. **User selects therapist** → `TherapistSelection` component
2. **Selection passed to parent** → `page.tsx` via callback
3. **Saved to state** → `selectedTherapist` state
4. **Persisted** → `localStorage.setItem()`
5. **Dynamic prompt** → `getDeveloperPrompt()` generates custom prompt
6. **API call** → Prompt sent to Gemini API via `/api/gemini`
7. **AI responds** → With therapist's personality

---

## 📊 Visual Indicators

### Home Page
When therapist is selected, you'll see:
```
┌──────────────────────────────────────┐
│ Dr. Aura is ready  [General Health]│
└──────────────────────────────────────┘
```

### Therapist Selection Page
Selected therapist shows:
- **Checkmark badge** in top-right corner
- **Highlighted border** (primary color)
- **Shadow effect**

---

## 🎯 How to Test

### Step 1: Select a Therapist

1. Click **"AI Therapists"** in sidebar
2. Click on **"Dr. Cognitive"** card
3. See success toast: "Dr. Cognitive selected!"

### Step 2: Start a Session

1. Go back to **"Home"**
2. Notice: "Dr. Cognitive is ready"
3. Click **"Begin Session"**
4. Start talking

### Step 3: See the Difference

**Try saying:** "I'm feeling anxious about work"

**Dr. Aura (General):** 
> "I hear you're feeling anxious about work. That's completely valid. Let's explore those feelings together and find ways to support you."

**Dr. Cognitive (CBT):**
> "Let's examine that anxiety. What specific thoughts are triggering these feelings? We can work on reframing those thought patterns together."

**Serenity (Mindfulness):**
> "Take a deep breath with me. Notice that anxiety without judgment. Let's ground ourselves in this present moment first."

---

## 💾 Data Persistence

### What Gets Saved

**localStorage:**
```javascript
{
  "selected_therapist": {
    "ai_id": "cbt-specialist",
    "ai_name": "Dr. Cognitive",
    "specialty": "Cognitive Behavioral Therapy",
    "personality_traits": ["structured", "analytical", ...],
    "default_communication_style": "solution-focused",
    "description": "...",
    "is_active": true
  }
}
```

### To Reset
```javascript
localStorage.removeItem('selected_therapist');
window.location.reload();
```

---

## 🔍 Debugging

### Check Console Logs

```javascript
// When selecting therapist
"Selected therapist: { ai_name: 'Dr. Cognitive', ... }"

// When starting session
"Generated prompt: You are Dr. Cognitive, an AI therapist..."
```

### Verify Selection

```javascript
// In browser console
const savedTherapist = localStorage.getItem('selected_therapist');
console.log(JSON.parse(savedTherapist));
```

---

## 📝 Adding New Therapists

To add a new therapist to the database:

1. Go to Firebase Console
2. Open `therapist_ais` collection
3. Add new document:

```json
{
  "ai_id": "trauma-specialist",
  "ai_name": "Dr. Grace",
  "specialty": "Trauma & PTSD",
  "description": "Specialized in trauma-informed care...",
  "personality_traits": ["gentle", "patient", "trauma-informed"],
  "default_communication_style": "gentle and validating",
  "is_active": true,
  "created_at": <timestamp>
}
```

4. Refresh app → New therapist appears!

---

## ✅ What Works Now

✅ **4 unique AI personalities** with different approaches
✅ **Dynamic system prompts** that adapt to selection
✅ **Persistent selection** across page refreshes
✅ **Visual feedback** on home page and selection page
✅ **Success notifications** when selecting
✅ **LocalStorage persistence**
✅ **Automatic loading** on app start
✅ **Smooth integration** with existing therapy sessions

---

## 🎨 UI/UX Features

### Selection Page
- **Card-based layout** for easy browsing
- **Hover effects** for interactivity
- **Selected state** with checkmark
- **Specialty badges** for quick identification
- **Personality trait tags**

### Home Page
- **Therapist name** displayed when ready
- **Specialty button** to quickly change
- **Seamless integration** with session flow

---

## 🚀 Benefits

### For Users
- 🎯 **Personalized therapy** approach
- 🔄 **Flexibility** to switch therapists
- 📊 **Clear specialties** to match needs
- 💡 **Transparent** about AI personality

### For Development
- 🧩 **Modular design** easy to extend
- 📦 **Database-driven** no code changes needed
- 🔧 **Type-safe** with TypeScript
- 🎨 **Reusable components**

---

## 📖 Related Files

- `src/app/page.tsx` - Main app, therapist state management
- `src/components/TherapistSelection.tsx` - Selection UI
- `src/app/api/gemini/route.ts` - API handler with prompt injection
- `src/types/database.ts` - TypeScript types
- `src/lib/firebase/init-extended-db.ts` - Database seeding

---

*Now your AI therapy sessions adapt to different therapeutic approaches!* 🎭✨

