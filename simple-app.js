const http = require('http');
const url = require('url');

const PORT = 3000;
const RELEASE_ID = process.env.RELEASE_ID || 'unknown';
const APP_POOL = process.env.APP_POOL || 'unknown';

let chaosMode = null;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    // Set common headers
    res.setHeader('X-App-Pool', APP_POOL);
    res.setHeader('X-Release-Id', RELEASE_ID);
    res.setHeader('Content-Type', 'application/json');
    
    // Handle chaos modes
    if (chaosMode === 'error') {
        res.statusCode = 500;
        res.end(JSON.stringify({ 
            error: 'Chaos mode: internal server error',
            pool: APP_POOL 
        }));
        return;
    }
    
    // Handle different endpoints
    if (pathname === '/version' || pathname === '/') {
        res.statusCode = 200;
        res.end(JSON.stringify({
            version: RELEASE_ID,
            pool: APP_POOL,
            timestamp: new Date().toISOString(),
            status: 'healthy'
        }));
    } 
    else if (pathname === '/healthz') {
        res.statusCode = 200;
        res.end(JSON.stringify({
            status: 'healthy',
            pool: APP_POOL,
            timestamp: new Date().toISOString()
        }));
    }
    else if (pathname === '/chaos/start') {
        chaosMode = parsedUrl.query.mode || 'error';
        res.statusCode = 200;
        res.end(JSON.stringify({
            message: `Chaos mode started: ${chaosMode}`,
            pool: APP_POOL
        }));
    }
    else if (pathname === '/chaos/stop') {
        chaosMode = null;
        res.statusCode = 200;
        res.end(JSON.stringify({
            message: 'Chaos mode stopped',
            pool: APP_POOL
        }));
    }
    else {
        res.statusCode = 404;
        res.end(JSON.stringify({
            error: 'Endpoint not found',
            path: pathname
        }));
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Pool: ${APP_POOL}, Release: ${RELEASE_ID}`);
});
