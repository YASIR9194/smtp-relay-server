const express = require('express');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(express.json());

// SendGrid SMTP configuration
const transporter = nodemailer.createTransport({
    host: process.env.RELAY_HOST || 'smtp.sendgrid.net',
    port: process.env.RELAY_PORT || 587,
    secure: false,
    auth: {
        user: process.env.RELAY_USER || 'apikey',
        pass: process.env.RELAY_PASS
    }
});

// HTTP endpoint to send email
app.post('/send-email', async (req, res) => {
    try {
        const { from, to, subject, text, html } = req.body;

        const info = await transporter.sendMail({
            from: from || 'noreply@example.com',
            to,
            subject,
            text,
            html
        });

        console.log(`Email sent: ${info.messageId}`);
        res.json({ success: true, messageId: info.messageId });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'SMTP HTTP Wrapper is running' });
});

const PORT = process.env.HTTP_PORT || 3000;
app.listen(PORT, () => {
    console.log(`HTTP SMTP Wrapper running on port ${PORT}`);
    console.log(`Send POST requests to http://localhost:${PORT}/send-email`);
});
