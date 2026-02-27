# 🛒 DukaPOS — Smart Point of Sale for Uganda

**The complete POS system built for Ugandan retail shops.**
Track sales, manage stock, customer credit, expenses, suppliers and more — all offline.

---

## 🚀 Quick Deploy (Free — 5 minutes)

### Step 1: Upload to GitHub

1. Go to [github.com](https://github.com) → Sign up or login
2. Click **"New repository"** → name it `dukapos`
3. Set to **Public** → Click **"Create repository"**
4. Click **"uploading an existing file"**
5. Drag and drop the **entire contents** of this folder
6. Click **"Commit changes"**

---

### Step 2: Deploy on Vercel (FREE)

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **"Add New Project"**
3. Select your `dukapos` repository
4. Vercel auto-detects Create React App — **no config needed**
5. Click **"Deploy"** → Wait ~2 minutes
6. Your app is live at: `https://dukapos.vercel.app` (or your custom name)

---

### Step 3: Install on Android (PWA)

1. Open your Vercel URL in **Chrome** on Android
2. Tap the **3-dot menu** (top right)
3. Tap **"Add to Home Screen"**
4. Tap **"Add"** → App icon appears on home screen
5. Opens like a native app — works offline!

---

### Step 4: Install on iPhone/iPad (PWA)

1. Open your Vercel URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share button** (square with arrow)
3. Tap **"Add to Home Screen"**
4. Tap **"Add"** → Done!

---

### Step 5: Share with Shops

Share your Vercel URL via WhatsApp or SMS:
```
"Try DukaPOS — free POS for your shop! 
Works on any phone, tracks sales, stock & customer debts.
👉 https://your-app.vercel.app"
```

---

## 💰 Monetization Plan

| Plan | Price | Limit |
|------|-------|-------|
| Free | UGX 0 | 50 products |
| Pro | UGX 50,000/month | Unlimited + all features |
| Annual Pro | UGX 480,000/year | (2 months free) |

**Revenue projection:**
- 50 shops × UGX 50,000 = **UGX 2.5M/month**
- 200 shops × UGX 50,000 = **UGX 10M/month**

**How to collect payment:**
- MTN MoMo or Airtel Money
- Simply check payment manually and flip `isPro` in the database
- Future: integrate Flutterwave or Pesapal for automatic upgrades

---

## ✨ Features

| Feature | Free | Pro |
|---------|------|-----|
| Point of Sale | ✓ | ✓ |
| Up to 50 Products | ✓ | — |
| Unlimited Products | — | ✓ |
| Sales History | ✓ | ✓ |
| Expense Tracker | ✓ | ✓ |
| Customer Credit Tracking | ✓ | ✓ |
| Supplier Management | — | ✓ |
| Purchase Orders | — | ✓ |
| End of Day Reports | — | ✓ |
| Advanced P&L Analytics | — | ✓ |
| Print Receipts | ✓ | ✓ |
| Works Offline (PWA) | ✓ | ✓ |
| Mobile App (installable) | ✓ | ✓ |

---

## 🔧 Local Development

```bash
# Install dependencies
npm install

# Run locally
npm start

# Build for production
npm run build
```

---

## 📁 Project Structure

```
dukapos-pwa/
├── public/
│   ├── index.html          # PWA shell with splash screen
│   ├── manifest.json       # Makes it installable
│   ├── service-worker.js   # Offline support
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
├── src/
│   ├── index.js            # React entry point
│   └── App.jsx             # Complete application
├── package.json
└── README.md
```

---

## 🇺🇬 Built for Uganda

DukaPOS is designed specifically for Ugandan retail shops:
- **Prices in UGX** (Ugandan Shillings)
- **Mobile Money** payment tracking (MTN MoMo, Airtel Money)
- **Credit sales** — track who owes you money
- **Works on cheap Android phones** — optimized for low-end devices
- **100% offline** — no internet needed after first load

---

*Built with React · Deployed on Vercel · Data stored in browser localStorage*
