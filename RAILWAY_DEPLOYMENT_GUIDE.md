# Railway Deployment Guide for SMTP Relay Server

This guide will walk you through deploying your SMTP relay server to Railway.app step-by-step.

## What is Railway?

Railway is a cloud platform that makes it easy to deploy applications. It automatically:
- Provides a public domain for your app
- Manages environment variables securely
- Handles server resources and scaling
- Deploys directly from your Git repository

## Step-by-Step Deployment Tutorial

### Step 1: Sign Up for Railway

1. Go to https://railway.app/
2. Click "Start a New Project" or "Login"
3. Sign up using your GitHub account (recommended) or email
4. Verify your email if needed

**Why GitHub?** Connecting with GitHub makes deployment easier because Railway can directly access your code repositories.

### Step 2: Create a New Project

1. After logging in, click "New Project"
2. You'll see several options:
   - Deploy from GitHub repo (if you pushed code to GitHub)
   - Deploy from template
   - Empty project

3. For now, select "Empty Project"

### Step 3: Deploy from Local Files (Option A - Manual Upload)

Since your code is on your local machine, we have two options:

**Option A: Push to GitHub first (RECOMMENDED)**

1. Go to GitHub.com and create a new repository
   - Click the "+" icon → "New repository"
   - Name it: `smtp-relay-server`
   - Make it Public or Private
   - Don't add README, .gitignore, or license (we already have these)
   - Click "Create repository"

2. In your terminal, run these commands:
   ```bash
   cd C:/Users/ADMIN/SMTP
   git remote add origin https://github.com/YOUR_USERNAME/smtp-relay-server.git
   git branch -M main
   git push -u origin main
   ```
   Replace YOUR_USERNAME with your actual GitHub username.

3. Go back to Railway dashboard
4. Click "New Project" → "Deploy from GitHub repo"
5. Select your `smtp-relay-server` repository
6. Railway will automatically detect it's a Node.js app and start deploying

**Option B: Use Railway CLI (Alternative method)**

1. Install Railway CLI:
   ```bash
   npm install -g @railway/cli
   ```

2. Login to Railway:
   ```bash
   railway login
   ```
   This will open a browser for authentication.

3. Initialize Railway in your project:
   ```bash
   cd C:/Users/ADMIN/SMTP
   railway init
   ```
   This links your local folder to a Railway project.

4. Deploy:
   ```bash
   railway up
   ```
   This uploads your code and deploys it.

### Step 4: Configure Environment Variables

This is CRITICAL - your server needs these to work:

1. In Railway dashboard, click on your project
2. Go to "Variables" tab (or "Settings" → "Environment Variables")
3. Add these variables one by one:

   Click "New Variable" for each:

   - **Variable Name:** `RELAY_HOST`
     **Value:** `smtp.sendgrid.net`

   - **Variable Name:** `RELAY_PORT`
     **Value:** `587`

   - **Variable Name:** `RELAY_USER`
     **Value:** `apikey`

   - **Variable Name:** `RELAY_PASS`
     **Value:** `YOUR_SENDGRID_API_KEY` (use your actual SendGrid API key from .env file)

4. Click "Save" or "Add" after each variable

**Why?** These environment variables tell your server:
- Where to send emails (SendGrid SMTP server)
- How to authenticate with SendGrid (your API key)
- Railway automatically provides PORT variable, so you don't need to set SMTP_PORT

### Step 5: Configure Start Command

Railway needs to know how to start your app:

1. Go to "Settings" tab in your Railway project
2. Find "Start Command" or "Build & Deploy" section
3. Set **Start Command** to: `npm start`
4. Set **Build Command** to: `npm install` (usually auto-detected)

**What this does:**
- `npm install` downloads all required packages (smtp-server, nodemailer, dotenv)
- `npm start` runs the command defined in package.json (which is `node index.js`)

### Step 6: Get Your Public Domain

1. After deployment completes (you'll see "Active" status)
2. Go to "Settings" tab
3. Find "Domains" section
4. Click "Generate Domain"
5. Railway will give you a domain like: `smtp-relay-server-production-xxxx.up.railway.app`

**Important:** This is an HTTP/HTTPS domain. For SMTP, you need the TCP address.

6. Look for "Public Networking" or "TCP Proxy" section:
   - Railway provides: `hostname:port` for TCP connections
   - Example: `smtp-relay-server.railway.internal:2525`

### Step 7: Enable TCP/SMTP Access

Railway free tier may not expose TCP ports directly. Here's what to do:

1. Check if Railway provides "TCP Proxy" in Settings
2. If not available on free tier, you have two options:

   **Option A:** Use Railway's internal networking (for apps within Railway only)

   **Option B:** Upgrade to Railway Pro ($5/month) for TCP proxy support

For Instantly integration, you'll need TCP access or use Railway Pro.

### Step 8: Testing Your Deployment

Once deployed, test with this script:

```javascript
// test-railway.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'YOUR-RAILWAY-DOMAIN.railway.app', // Replace with your domain
    port: 2525, // Or the port Railway assigned
    secure: false,
    tls: {
        rejectUnauthorized: false
    }
});

transporter.sendMail({
    from: 'test@primaryemail.buzz',
    to: 'ay091863@gmail.com',
    subject: 'Test from Railway Deployment',
    text: 'This email was sent through Railway-deployed SMTP server!'
}, (error, info) => {
    if (error) {
        console.error('Error:', error);
    } else {
        console.log('Success:', info.messageId);
    }
});
```

### Step 9: Configure Instantly

Once your Railway server is running:

1. Go to https://app.instantly.ai/app/accounts
2. Click "Add Account" or "Settings"
3. Enter SMTP settings:
   - **SMTP Host:** Your Railway domain (without https://)
   - **SMTP Port:** The port Railway assigned (check in Settings → Public Networking)
   - **Username:** Leave blank (auth optional)
   - **Password:** Leave blank
   - **TLS:** Disabled

### Step 10: Monitor Your Server

Railway provides excellent monitoring:

1. **Logs:** Click "Deployments" → "View Logs" to see console output
   - You'll see all the log messages from smtp-relay-server.js
   - Shows connections, received emails, relay status

2. **Metrics:** See CPU, memory, and network usage

3. **Deployments:** History of all deployments and their status

## Troubleshooting

### Issue 1: Port Binding Error
**Error:** `EADDRINUSE: address already in use`
**Solution:** Railway automatically assigns PORT. Make sure your code uses `process.env.PORT` (we already did this).

### Issue 2: Environment Variables Not Working
**Error:** `WARNING: No relay credentials configured`
**Solution:**
- Double-check all environment variables are set correctly in Railway dashboard
- Redeploy after adding variables (click "Deploy" again)

### Issue 3: TCP Port Not Accessible
**Error:** Can't connect to SMTP from Instantly
**Solution:**
- Railway free tier may not expose TCP ports
- Consider upgrading to Railway Pro ($5/month)
- Alternative: Use a different platform that supports TCP on free tier (Render.com, Fly.io)

## Alternative: Render.com Deployment

If Railway doesn't work for SMTP/TCP, try Render.com:

1. Go to https://render.com/
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Settings:
   - **Name:** smtp-relay-server
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
6. Add environment variables (same as Railway)
7. Click "Create Web Service"

Render provides TCP access on free tier.

## Cost Comparison

- **Railway Free Tier:** $5 credit, then $5/month for Pro (needed for TCP)
- **Render Free Tier:** Free, includes TCP support, but limited hours
- **Fly.io Free Tier:** Free with TCP support, 256MB RAM

## Summary

You've learned:
1. How to commit code to Git
2. How to push code to GitHub
3. How to deploy on Railway
4. How to configure environment variables
5. How to monitor and troubleshoot deployments
6. Alternative deployment options

This knowledge applies to any Node.js application, not just SMTP servers!
