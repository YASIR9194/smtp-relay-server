const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure to send through our local SMTP relay server
const transporter = nodemailer.createTransport({
    host: 'localhost',
    port: process.env.SMTP_PORT || 2525,
    secure: false,
    tls: {
        rejectUnauthorized: false
    }
});

// Email configuration
const mailOptions = {
    from: 'test@primaryemail.buzz',
    to: 'ay091863@gmail.com', // Your Gmail address
    subject: 'Test Email from SMTP Relay Server',
    text: 'This is a test email sent through the SMTP relay server.',
    html: '<h1>Test Email</h1><p>This is a test email sent through the SMTP relay server.</p><p>Sent via SendGrid relay!</p>'
};

console.log('Sending test email...');
console.log('From:', mailOptions.from);
console.log('To:', mailOptions.to);
console.log('Subject:', mailOptions.subject);
console.log('\nMake sure the SMTP relay server is running: npm start\n');

transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
        console.error('Error sending email:', error);
        process.exit(1);
    } else {
        console.log('✓ Email sent successfully!');
        console.log('Message ID:', info.messageId);
        console.log('\nCheck:');
        console.log('1. emails/ folder for saved copy');
        console.log('2. logs/smtp-relay.log for server logs');
        console.log('3. Your inbox for the received email');
        process.exit(0);
    }
});
