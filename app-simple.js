// Simple test file that returns JSON
const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    
    // Set headers
    res.setHeader('X-App-Pool', process.env.APP_POOL || 'unknown');
    res.setHeader('X-Release-Id', process.env.RELEASE_ID || 'unknown');
    res.setHeader('Content-Type', 'application/json');
    
    if (parsedUrl.pathname === '/version' || parsedUrl.pathname === '/') {
        res.writeHead(200);
        res.end(JSON.stringify({
            version: process.env.RELEASE_ID || 'unknown',
            pool: process.env.APP_POOL || 'unknown',
            timestamp: new Date().toISOString(),
            path: parsedUrl.pathname
        }));
    } else if (parsedUrl.pathname === '/healthz') {
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'healthy',
            pool: process.env.APP_POOL || 'unknown'
        }));
    } else if (parsedUrl.pathname === '/chaos/start') {
        res.writeHead(200);
        res.end(JSON.stringify({
            message: 'Chaos started (simulated)',
            pool: process.env.APP_POOL || 'unknown',
            mode: parsedUrl.query.mode || 'error'
        }));
    } else if (parsedUrl.pathname === '/chaos/stop') {
        res.writeHead(200);
        res.end(JSON.stringify({
            message: 'Chaos stopped',
            pool: process.env.APP_POOL || 'unknown'
        }));
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({
            error: 'Not found',
            path: parsedUrl.pathname
        }));
    }
});

server.listen(3000, '0.0.0.0', () => {
    console.log(`Server running on port 3000 - Pool: ${process.env.APP_POOL}`);
});
