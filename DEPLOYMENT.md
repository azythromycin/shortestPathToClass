# Deployment Guide - ASU Shortest Path Finder

## Quick Deploy to Vercel (5 minutes!)

### Step 1: Initialize Git (if not already done)

```bash
cd /home/azy/Documents/shortestPart
git init
git add .
git commit -m "Initial commit: ASU Shortest Path Finder"
```

### Step 2: Create GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `asu-shortest-path` (or any name you like)
4. Description: "ASU campus shortest path finder using Dijkstra's algorithm"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README, .gitignore, or license (we already have these)
7. Click **"Create repository"**

### Step 3: Push to GitHub

GitHub will show you commands. Use these (replace `YOUR_USERNAME` with your GitHub username):

```bash
git remote add origin https://github.com/YOUR_USERNAME/asu-shortest-path.git
git branch -M main
git push -u origin main
```

If you get authentication errors, you may need to:
- Use a Personal Access Token instead of password
- Or set up SSH keys

### Step 4: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (use GitHub to sign in - easiest!)
2. Click **"Add New Project"**
3. Import your GitHub repository (`asu-shortest-path`)
4. Vercel will automatically detect Next.js! ✅
5. **Settings to check:**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./` (leave as is)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm install` (auto-detected)
6. Click **"Deploy"** 🚀

### Step 5: Wait for Build

- Vercel will automatically:
  - Install dependencies (`npm install`)
  - Build your Next.js app (`npm run build`)
  - Deploy all API routes as serverless functions
  - Give you a live URL!

### Step 6: You're Done! 🎉

Vercel will give you a URL like: `https://asu-shortest-path.vercel.app`

**That's it!** Your app is live and will automatically redeploy whenever you push to GitHub!

---

## What Vercel Does Automatically

✅ Detects Next.js framework  
✅ Builds your project  
✅ Deploys API routes as serverless functions  
✅ Handles all routing  
✅ Provides HTTPS automatically  
✅ Auto-deploys on every git push  
✅ No server management needed!  

## Troubleshooting

### Build Fails?
- Check the build logs in Vercel dashboard
- Make sure `package.json` has all dependencies
- Ensure TypeScript compiles without errors

### API Routes Not Working?
- Vercel automatically handles Next.js API routes
- Check that routes are in `app/api/` directory
- Verify the route exports the correct HTTP methods (GET, POST, etc.)

### Map Not Showing?
- Leaflet CSS should be imported in `globals.css`
- Make sure `leaflet` and `react-leaflet` are in dependencies
- Check browser console for errors

---

## Updating Your App

After making changes:

```bash
git add .
git commit -m "Your commit message"
git push
```

Vercel will automatically detect the push and redeploy! 🚀

