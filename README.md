# SMTP Relay Server for Instantly

A Node.js SMTP relay server that can both receive and send emails. Perfect for use with Instantly and other email marketing platforms.

## Features

### SMTP Relay Server
- **Receives emails** on port 2525 (configurable)
- **Sends emails** via SendGrid, Gmail, or other SMTP providers
- Saves all emails to the `emails/` directory
- Logs all activity to `logs/smtp-relay.log`
- No authentication required (configurable)
- TLS disabled for easy testing
- Compatible with Instantly, Mailreef, and other email platforms

### Two Modes
1. **RECEIVE ONLY**: Saves emails locally (no relay credentials needed)
2. **RECEIVE & SEND**: Relays emails to real recipients via SendGrid/Gmail

## Installation

```bash
npm install
```

## Usage

### Start the SMTP Server
```bash
npm start
```

Or directly:
```bash
node index.js
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` file with your settings:

### For RECEIVE ONLY mode (no sending):
```bash
SMTP_PORT=2525
# Leave RELAY_PASS empty
```

### For RECEIVE & SEND mode (with SendGrid):
```bash
SMTP_PORT=2525
RELAY_HOST=smtp.sendgrid.net
RELAY_PORT=587
RELAY_USER=apikey
RELAY_PASS=your-sendgrid-api-key-here
```

### For RECEIVE & SEND mode (with Gmail):
```bash
SMTP_PORT=2525
RELAY_HOST=smtp.gmail.com
RELAY_PORT=587
RELAY_USER=your-email@gmail.com
RELAY_PASS=your-app-password
```

For Instantly integration, use port 25, 587, or 2525 depending on your setup.

## Testing

### Quick Test (send email through the relay):
```bash
node test-send.js
```

Edit `test-send.js` to change the recipient email address.

### Using telnet:
```bash
telnet localhost 2525
EHLO localhost
MAIL FROM:<sender@example.com>
RCPT TO:<recipient@example.com>
DATA
Subject: Test Email

This is a test email.
.
QUIT
```

### Using Node.js nodemailer:
```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'localhost',
    port: 2525,
    secure: false,
    tls: {
        rejectUnauthorized: false
    }
});

transporter.sendMail({
    from: 'sender@example.com',
    to: 'recipient@example.com',
    subject: 'Test Email',
    text: 'This is a test email'
});
```

## Using with Instantly

### Setup Steps:

1. **Configure relay** (optional - skip for receive-only mode):
   - Edit `.env` file with your SendGrid API key or Gmail credentials
   - If no relay is configured, emails will be saved but not sent to real recipients

2. **Start the server**:
   ```bash
   npm start
   ```

3. **Configure Instantly** with these SMTP settings:
   - SMTP Host: `your-server-ip` or `localhost` (for local testing)
   - SMTP Port: `2525` (or your configured port)
   - Authentication: None (or configure as needed)
   - TLS/SSL: Disabled (for testing)

4. **Send emails from Instantly**:
   - Emails will be received by your server
   - If relay is configured, they'll be forwarded to real recipients
   - All emails are saved to `emails/` folder

5. **Monitor activity**:
   - Check `emails/` folder for received emails
   - Check `logs/smtp-relay.log` for server activity
   - Check recipient inbox for delivered emails (if relay is configured)

## Directory Structure

```
SMTP/
├── smtp-server.js       # Simple SMTP server (receive only)
├── smtp-relay-server.js # SMTP relay server (receive & send)
├── index.js             # Server runner (uses relay by default)
├── test-send.js         # Test script for sending emails
├── package.json         # Project dependencies
├── .env.example         # Environment configuration example
├── .env                 # Your configuration (create from .env.example)
├── logs/                # Server logs (auto-created)
│   └── smtp-relay.log
└── emails/              # Received emails (auto-created)
    └── email-*.txt
```

## Security Warning

This implementation is for **development and testing purposes only**. Do not use in production without implementing proper security measures:

- The SMTP server has no authentication by default
- No TLS/SSL encryption
- All emails are saved as plain text files

## License

ISC
