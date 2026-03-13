# 🎯 Resume Analyzer — Deployment Guide

Your AI-powered resume analyzer is ready! Follow these steps to get it live on the internet.

---

## Step 1 — Create a GitHub Account (if you don't have one)

1. Go to **github.com**
2. Click **Sign up** and create a free account
3. Verify your email

---

## Step 2 — Create a New GitHub Repository

1. Once logged in, click the **+** button in the top right → **New repository**
2. Name it: `resume-analyzer`
3. Set it to **Public**
4. Click **Create repository**

---

## Step 3 — Upload Your Code to GitHub

You'll see a page with instructions. Do these commands in your terminal (Mac: open Terminal app, Windows: open Command Prompt):

```bash
# Navigate to the project folder (adjust path if needed)
cd /path/to/resume-analyzer

# Initialize git
git init
git add .
git commit -m "Initial commit"

# Connect to your GitHub repo (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/resume-analyzer.git
git branch -M main
git push -u origin main
```

Your code is now on GitHub! 🎉

---

## Step 4 — Deploy to Vercel

1. Go to **vercel.com** and click **Sign Up**
2. Choose **Continue with GitHub** — this links your accounts
3. Click **Add New Project**
4. Find your `resume-analyzer` repo and click **Import**
5. Under **Environment Variables**, add:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `your_actual_api_key_here`
6. Click **Deploy**

Vercel will build and deploy your app. In 2–3 minutes, you'll have a live URL like:
`https://resume-analyzer-yourusername.vercel.app`

---

## Step 5 — Test It!

1. Go to your live URL
2. Upload a sample resume PDF
3. Optionally paste a job description
4. Click **Analyze My Resume**

---

## Updating Your App Later

Whenever you make changes to the code:

```bash
git add .
git commit -m "describe what you changed"
git push
```

Vercel will automatically redeploy. It's that simple!

---

## Troubleshooting

**"Module not found" error on Vercel?**
→ Make sure you committed all files including `package.json`

**"Invalid API key" error?**
→ Go to Vercel dashboard → Your project → Settings → Environment Variables → check your key

**File upload not working?**
→ Make sure you're uploading PDF or DOCX files under 10MB

---

## Cost Estimate

- Vercel hosting: **Free** (hobby plan)
- Anthropic API: ~**$0.01–0.05 per analysis** (very cheap)
- Load $5 credit and it'll last you hundreds of analyses

---

Built with Next.js + Claude AI 🤖
