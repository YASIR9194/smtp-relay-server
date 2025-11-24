# Cloudflare Tunnel Setup for SMTP Server

## Why Cloudflare Tunnel?
- **100% FREE** - No credit card required
- Exposes your local SMTP server to the internet
- Secure tunnel to localhost
- Perfect for Instantly integration

## Step-by-Step Setup:

### Step 1: Download Cloudflare Tunnel (cloudflared)

1. Go to: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/
2. Download Windows version
3. Or download directly: https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe

### Step 2: Install cloudflared

1. Rename downloaded file to `cloudflared.exe`
2. Move it to: `C:\Users\ADMIN\cloudflared.exe`

### Step 3: Authenticate with Cloudflare

Open PowerShell and run:
```powershell
C:\Users\ADMIN\cloudflared.exe login
```

This opens browser - log in with your Cloudflare account (free signup if you don't have one)

### Step 4: Create Tunnel for SMTP

Run this command to expose your SMTP server:
```powershell
C:\Users\ADMIN\cloudflared.exe tunnel --url tcp://localhost:2525
```

This will give you a public URL that forwards to your local SMTP server!

### Step 5: Use with Instantly

The tunnel will provide a URL like: `tcp://random-name.trycloudflare.com`

Use this in Instantly configuration:
- SMTP Host: `random-name.trycloudflare.com`
- SMTP Port: The port cloudflare provides
- No authentication needed

---

## Alternative: Simple Free Option - Use Serveo

Even simpler than Cloudflare:

```bash
ssh -R 2525:localhost:2525 serveo.net
```

This instantly gives you a public address for your SMTP server!

---

## Best Recommendation:

Actually, for SMTP specifically with Instantly, the **easiest solution** is:

### Just run your server locally and use localhost.run SSH tunnel:

```bash
ssh -R 2525:localhost:2525 nokey@localhost.run
```

This gives instant public TCP access to your SMTP server - perfect for Instantly!
