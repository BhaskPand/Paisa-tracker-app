# Paisa Tracker — Complete Setup Guide

## What You Need (One-Time Install)
- Node.js 18+ → https://nodejs.org
- Git → https://git-scm.com
- Android phone with USB cable (for testing)
  OR install "Expo Go" app on any phone

---

## STEP 1: Install Tools

```bash
# Install global tools
npm install -g expo-cli eas-cli

# Verify
node --version     # must be 18+
expo --version
eas --version
```

---

## STEP 2: Create Project & Copy Files

```bash
# Create expo project
npx create-expo-app paisa-tracker --template blank-typescript
cd paisa-tracker

# Copy ALL files from what was generated into this folder:
# - App.tsx (replace existing)
# - app.json (replace existing)
# - eas.json
# - babel.config.js (replace existing)
# - tsconfig.json (replace existing)
# - src/ folder (entire folder)
```

---

## STEP 3: Install Dependencies

```bash
# Run these one by one
npx expo install expo-sqlite expo-file-system expo-sharing expo-notifications expo-device expo-clipboard

npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack

npx expo install react-native-screens react-native-safe-area-context react-native-gesture-handler

npx expo install react-native-svg

npm install victory-native zustand @expo/vector-icons

# Fix any peer deps
npx expo install
```

---

## STEP 4: Get Free Gemini API Key

1. Go to: https://aistudio.google.com
2. Sign in with Google account
3. Click **"Get API Key"** → **"Create API key in new project"**
4. Copy the key
5. Open: `src/constants/index.ts`
6. Replace `YOUR_GEMINI_API_KEY_HERE` with your key

---

## STEP 5: Run the App

### Option A — Expo Go (Easiest, works on any phone)
```bash
npx expo start
```
- Install "Expo Go" from Play Store / App Store
- Scan the QR code shown in terminal
- App loads in 30 seconds

### Option B — Direct on Android (Full features including SMS)
```bash
# Enable Developer Mode on your Android phone:
# Settings → About Phone → tap Build Number 7 times

# Enable USB Debugging:
# Settings → Developer Options → USB Debugging → ON

# Connect phone via USB, then:
npx expo start --android
```

### Option C — Android Emulator
```bash
# Install Android Studio first, create an AVD, then:
npx expo start --android
```

---

## WHAT YOU SHOULD SEE

After running:
1. 💰 Paisa Tracker loading screen (2 seconds)
2. Dashboard with sample transactions already loaded
3. Total balance: ₹76,820.50 (from sample data)
4. Bottom tabs: Home | Transactions | Reports | Profile

Test each tab:
- **Home** → See balance card, recent 5 transactions
- **Transactions** → Full list, try searching "Swiggy"
- **Reports** → Switch between Bar chart and Category donut
- **Profile** → See accounts, tap "AI Savings Advisor"

---

## STEP 6: Add Your Real Data

### Add Your Accounts First (Profile tab):
1. Open Profile tab
2. Tap "+ Add Account"
3. Add SBI account → enter your actual last 4 digits and balance
4. Add HDFC account (or whatever you use)

### Import Real SMS Transactions:
**On Android:**
1. Open your SMS app
2. Find a UPI transaction message (from GPay, PhonePe, Paytm, or your bank)
3. Long press → Select all → Copy
4. Open Paisa Tracker → Transactions tab → "Import SMS"
5. Tap 📋 Paste → "Parse SMS" → "Import"

**On iPhone:**
Same steps — the manual paste works identically

---

## STEP 7: Build for Play Store

### Setup EAS (one-time):
```bash
# Login to Expo account (create free account at expo.dev)
eas login

# Configure EAS in your project
eas build:configure

# This creates eas.json (already included) and links to your account
```

### Update app.json:
```json
"extra": {
  "eas": {
    "projectId": "YOUR_PROJECT_ID"  // EAS gives you this after eas build:configure
  }
}
```

### Create app icon:
1. Go to https://icon.kitchen
2. Upload any logo/image
3. Download the icon pack
4. Replace: assets/icon.png, assets/adaptive-icon.png, assets/splash.png

### Build Preview APK (for testing, no Play Store):
```bash
eas build --platform android --profile preview
# Takes 10-15 mins on EAS free tier
# Downloads a .apk file you can install directly
```

### Build Production AAB (for Play Store):
```bash
eas build --platform android --profile production
# Takes 10-15 mins
# Downloads a .aab file — upload this to Play Store
```

**IMPORTANT — Save Your Keystore:**
```bash
# After first build, download and save your keystore FOREVER
eas credentials
# Never lose this file — you need it for every future update
```

---

## STEP 8: Upload to Play Store

1. Go to play.google.com/console
2. Pay ₹1,750 one-time registration fee
3. Create new app → Category: Finance
4. Upload your .aab file
5. Fill in listing:
   - Title: "Paisa Tracker - UPI Expense Manager"
   - Description: "Track all your UPI and bank transactions in one place..."
   - Screenshots: take from your phone
6. Privacy Policy: use the in-app URL or host on GitHub Pages
7. Content Rating: complete questionnaire
8. Submit for review (takes 1-7 days)

---

## COMMON ERRORS & FIXES

| Error | Fix |
|-------|-----|
| `Cannot find module 'expo-sqlite'` | Run: `npx expo install expo-sqlite` |
| `TypeError: undefined is not a function` | Restart metro: Ctrl+C then `npx expo start --clear` |
| SMS not auto-reading | Use real Android device; emulators can't read SMS |
| Gemini 403 error | Check API key in constants/index.ts; enable Generative Language API in Google Cloud |
| Charts not showing | Run: `npm install victory-native react-native-svg` |
| Navigation error | Run: `npx expo install react-native-screens react-native-safe-area-context` |
| Build fails - keystore | Run: `eas credentials --platform android` |
| Dark mode not working | Check `userInterfaceStyle: "automatic"` in app.json |

---

## PROJECT STRUCTURE

```
paisa-tracker/
├── App.tsx                          ← Root, DB init, loading screen
├── app.json                         ← Expo config + permissions
├── eas.json                         ← Play Store build config
├── src/
│   ├── constants/
│   │   ├── index.ts                 ← All strings, categories, API key
│   │   └── theme.ts                 ← Dark/light mode colors
│   ├── database/
│   │   ├── schema.ts                ← TypeScript types
│   │   └── db.ts                    ← All SQLite operations
│   ├── utils/
│   │   ├── smsParser.ts             ← UPI SMS parser (all formats)
│   │   ├── gemini.ts                ← AI advisor with weekly cache
│   │   ├── csvExport.ts             ← CSV export + share
│   │   └── notifications.ts         ← Budget alerts
│   ├── store/
│   │   └── useStore.ts              ← Zustand global state
│   ├── hooks/
│   │   └── useTheme.ts              ← Theme hook
│   ├── navigation/
│   │   └── AppNavigator.tsx         ← All tabs + stack screens
│   ├── components/
│   │   ├── TransactionCard.tsx      ← Transaction row
│   │   ├── BalanceCard.tsx          ← Total balance card
│   │   ├── EmptyState.tsx           ← Empty screen placeholder
│   │   └── LoadingSpinner.tsx       ← Loading indicator
│   └── screens/
│       ├── HomeScreen.tsx           ← Dashboard
│       ├── TransactionsScreen.tsx   ← Full list + filters
│       ├── ReportsScreen.tsx        ← Charts + analytics
│       ├── ProfileScreen.tsx        ← Settings + AI advisor
│       ├── AddTransactionScreen.tsx ← Manual add form
│       ├── ImportSMSScreen.tsx      ← SMS import (Android + iOS)
│       ├── AddAccountScreen.tsx     ← Add/edit account
│       ├── BudgetsScreen.tsx        ← Monthly budget manager
│       ├── TransactionDetailScreen.tsx ← View/delete transaction
│       └── PrivacyPolicyScreen.tsx  ← Required for Play Store
```

---

## TOTAL COST BREAKDOWN

| Item | Cost |
|------|------|
| React Native + Expo | ₹0 (free, open source) |
| SQLite (local storage) | ₹0 |
| Gemini API (1500 req/day free) | ₹0 |
| EAS Build (free tier) | ₹0 |
| GitHub (code storage) | ₹0 |
| Google Play Store (one-time) | ₹1,750 |
| **Total** | **₹1,750 one-time** |

Apple App Store = $99/year → skip for now, launch Android first.
