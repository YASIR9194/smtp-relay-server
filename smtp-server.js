const { SMTPServer } = require('smtp-server');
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

const SMTP_PORT = process.env.SMTP_PORT || 2525;
const logFile = path.join(logsDir, 'smtp.log');

// Logging function
function log(message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(logMessage.trim());
    fs.appendFileSync(logFile, logMessage);
}

// Create SMTP server
const server = new SMTPServer({
    // Disable authentication for easy testing
    // For Instantly, you might want to enable this with proper credentials
    authOptional: true,

    // Disable TLS for local testing
    secure: false,
    disabledCommands: ['STARTTLS'],

    // Handle incoming connections
    onConnect(session, callback) {
        log(`Connection from ${session.remoteAddress}`);
        return callback(); // Accept connection
    },

    // Handle authentication (if enabled)
    onAuth(auth, session, callback) {
        log(`Auth attempt: ${auth.username}`);
        // Accept any credentials for testing
        // In production, verify against real credentials
        callback(null, { user: auth.username });
    },

    // Handle MAIL FROM command
    onMailFrom(address, session, callback) {
        log(`MAIL FROM: ${address.address}`);
        return callback(); // Accept sender
    },

    // Handle RCPT TO command
    onRcptTo(address, session, callback) {
        log(`RCPT TO: ${address.address}`);
        return callback(); // Accept recipient
    },

    // Handle email data
    onData(stream, session, callback) {
        let emailData = '';

        stream.on('data', (chunk) => {
            emailData += chunk.toString();
        });

        stream.on('end', () => {
            const emailId = Date.now();
            const filename = path.join(emailsDir, `email-${emailId}.txt`);

            // Save email to file
            fs.writeFileSync(filename, emailData);
            log(`Email saved: ${filename}`);
            log(`Email size: ${emailData.length} bytes`);

            callback(null, 'Message accepted'); // Accept message
        });
    }
});

// Error handling
server.on('error', (err) => {
    log(`Server error: ${err.message}`);
    console.error('SMTP Server Error:', err);
});

// Start server
server.listen(SMTP_PORT, () => {
    log(`SMTP Server started on port ${SMTP_PORT}`);
    console.log('========================================');
    console.log('SMTP Server Running');
    console.log(`Port: ${SMTP_PORT}`);
    console.log(`Emails saved to: ${emailsDir}`);
    console.log(`Logs saved to: ${logFile}`);
    console.log('========================================');
    console.log('\nTest with telnet:');
    console.log(`  telnet localhost ${SMTP_PORT}`);
    console.log('  EHLO localhost');
    console.log('  MAIL FROM:<test@example.com>');
    console.log('  RCPT TO:<recipient@example.com>');
    console.log('  DATA');
    console.log('  Subject: Test Email');
    console.log('  ');
    console.log('  This is a test email.');
    console.log('  .');
    console.log('  QUIT');
    console.log('========================================\n');
});

module.exports = server;
