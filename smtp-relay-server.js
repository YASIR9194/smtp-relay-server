const { SMTPServer } = require('smtp-server');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Create necessary directories
const emailsDir = path.join(__dirname, 'emails');
const logsDir = path.join(__dirname, 'logs');

if (!fs.existsSync(emailsDir)) {
    fs.mkdirSync(emailsDir, { recursive: true });
}
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Railway/cloud deployment: use PORT if available, otherwise SMTP_PORT
const SMTP_PORT = process.env.PORT || process.env.SMTP_PORT || 2525;
const logFile = path.join(logsDir, 'smtp-relay.log');

// Relay configuration (SendGrid, Gmail, etc.)
const RELAY_HOST = process.env.RELAY_HOST || 'smtp.sendgrid.net';
const RELAY_PORT = process.env.RELAY_PORT || 587;
const RELAY_USER = process.env.RELAY_USER || 'apikey';
const RELAY_PASS = process.env.RELAY_PASS || '';

// Logging function
function log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(logMessage.trim());
    fs.appendFileSync(logFile, logMessage);
}

// Create nodemailer transporter for sending emails
let transporter = null;

if (RELAY_PASS) {
    transporter = nodemailer.createTransport({
        host: RELAY_HOST,
        port: RELAY_PORT,
        secure: false,
        auth: {
            user: RELAY_USER,
            pass: RELAY_PASS
        },
        tls: {
            rejectUnauthorized: false
        }
    });
    log('Email relay configured');
} else {
    log('WARNING: No relay credentials configured. Emails will be saved but not sent.');
}

// Create SMTP server for receiving
const server = new SMTPServer({
    authOptional: true,
    secure: false,
    disabledCommands: ['STARTTLS'],

    onConnect(session, callback) {
        log(`Connection from ${session.remoteAddress}`);
        return callback();
    },

    onAuth(auth, session, callback) {
        log(`Auth attempt: ${auth.username}`);
        callback(null, { user: auth.username });
    },

    onMailFrom(address, session, callback) {
        log(`MAIL FROM: ${address.address}`);
        return callback();
    },

    onRcptTo(address, session, callback) {
        log(`RCPT TO: ${address.address}`);
        return callback();
    },

    onData(stream, session, callback) {
        let emailData = '';

        stream.on('data', (chunk) => {
            emailData += chunk.toString();
        });

        stream.on('end', async () => {
            const emailId = Date.now();
            const filename = path.join(emailsDir, `email-${emailId}.txt`);

            // Save email to file
            fs.writeFileSync(filename, emailData);
            log(`Email saved: ${filename}`);
            log(`Email size: ${emailData.length} bytes`);

            // Parse email headers to extract subject and from
            const subjectMatch = emailData.match(/^Subject: (.*)$/m);
            const subject = subjectMatch ? subjectMatch[1] : 'No Subject';

            // Send email via relay if configured
            if (transporter && session.envelope && session.envelope.rcptTo && session.envelope.rcptTo.length > 0) {
                try {
                    const recipients = session.envelope.rcptTo.map(r => r.address);
                    log(`Relaying email to: ${recipients.join(', ')}`);

                    const info = await transporter.sendMail({
                        from: session.envelope.mailFrom ? session.envelope.mailFrom.address : 'noreply@example.com',
                        to: recipients,
                        subject: subject,
                        text: emailData,
                        html: emailData.includes('<html>') ? emailData : undefined
                    });

                    log(`Email relayed successfully: ${info.messageId}`);
                    callback(null, 'Message accepted and relayed');
                } catch (error) {
                    log(`Relay error: ${error.message}`);
                    callback(new Error('Failed to relay message'));
                }
            } else {
                log('Email saved but not relayed (no relay configured)');
                callback(null, 'Message accepted');
            }
        });
    }
});

// Error handling
server.on('error', (err) => {
    log(`Server error: ${err.message}`);
    console.error('SMTP Relay Server Error:', err);
});

// Start server
server.listen(SMTP_PORT, () => {
    log(`SMTP Relay Server started on port ${SMTP_PORT}`);
    console.log('========================================');
    console.log('SMTP Relay Server Running');
    console.log(`Port: ${SMTP_PORT}`);
    console.log(`Mode: ${transporter ? 'RECEIVE & SEND' : 'RECEIVE ONLY'}`);
    console.log(`Emails saved to: ${emailsDir}`);
    console.log(`Logs saved to: ${logFile}`);
    if (transporter) {
        console.log(`Relay: ${RELAY_HOST}:${RELAY_PORT}`);
    }
    console.log('========================================');
    console.log('\nConfiguration:');
    console.log('  Edit .env file to configure relay settings:');
    console.log('  RELAY_HOST=smtp.sendgrid.net');
    console.log('  RELAY_PORT=587');
    console.log('  RELAY_USER=apikey');
    console.log('  RELAY_PASS=your-sendgrid-api-key');
    console.log('========================================\n');
});

module.exports = server;
