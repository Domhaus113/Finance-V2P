# NonStop Finance Dashboard

Personal finance tracker for Domhaus (PTY) LTD.

## ⚠️ Important: If you see a build error on Vercel

When importing via GitHub, Vercel sometimes picks the wrong root directory.

**Fix:** In Vercel's project settings during import:
- Look for **"Root Directory"** field
- Set it to `nonstop-finance` (the folder name)
- OR if you uploaded the contents directly, leave it blank

---

## Deploy to Vercel — Two Options

### Option A — GitHub (recommended)

1. Go to https://github.com → New repository → name it `nonstop-finance`
2. Upload ALL files inside this folder (not the folder itself — the contents)
   - `package.json`, `vite.config.js`, `vercel.json`, `index.html`, `README.md`
   - The `src/` folder with `main.jsx` and `App.jsx`
3. Go to https://vercel.com → **Add New Project** → Import from GitHub
4. Select `nonstop-finance`
5. **Root Directory**: leave blank (files should be at repo root)
6. Click **Deploy**

### Option B — Vercel CLI (fastest if you have Node.js)

1. Install Node.js from https://nodejs.org
2. Open Terminal in this folder
3. Run: `npm install -g vercel`
4. Run: `vercel` and follow the prompts
5. Done — live URL in 60 seconds

### Option C — Local build then drag & drop

1. Open Terminal in this folder
2. Run: `npm install`
3. Run: `npm run build`
4. Go to https://vercel.com → drag the `dist` folder onto the dashboard

---

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:5173

