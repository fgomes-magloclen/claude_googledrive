const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PORT = 5000;

// Generate self-signed certificate if it doesn't exist
if (!fs.existsSync('cert.pem') || !fs.existsSync('key.pem')) {
    console.log('Generating self-signed certificate...');
    try {
        execSync('openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"', {
            stdio: 'inherit'
        });
        console.log('Certificate generated successfully!');
    } catch (error) {
        console.error('Error generating certificate. OpenSSL might not be installed.');
        console.error('Alternative: Install mkcert or use HTTP instead.');
        process.exit(1);
    }
}

// Read SSL certificate
const options = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
};

// MIME types
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Create HTTPS server
const server = https.createServer(options, (req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${error.code}`, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`\n✓ Server running at https://localhost:${PORT}/`);
    console.log(`\nNote: You'll see a security warning in your browser because this uses a self-signed certificate.`);
    console.log(`Click "Advanced" and "Proceed to localhost" to continue.\n`);
});
