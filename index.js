console.log('=================================');
console.log('Starting SMTP Relay Server');
console.log('=================================\n');

// Start SMTP Relay Server (can receive and send)
console.log('Loading SMTP Relay Server...');
require('./smtp-relay-server.js');

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n\nShutting down server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\nShutting down server...');
    process.exit(0);
});
