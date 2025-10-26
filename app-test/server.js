const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;
const RELEASE_ID = process.env.RELEASE_ID || 'unknown';
const APP_POOL = process.env.APP_POOL || 'unknown';

app.use(express.json());

let chaosMode = null;

// Middleware to add headers
app.use((req, res, next) => {
    res.setHeader('X-App-Pool', APP_POOL);
    res.setHeader('X-Release-Id', RELEASE_ID);
    next();
});

// Version endpoint
app.get('/version', (req, res) => {
    if (chaosMode === 'error') {
        return res.status(500).json({ error: 'Chaos mode: error' });
    }
    if (chaosMode === 'timeout') {
        setTimeout(() => {
            res.json({
                version: RELEASE_ID,
                pool: APP_POOL,
                timestamp: new Date().toISOString(),
                status: 'healthy'
            });
        }, 10000); // 10 second timeout
        return;
    }
    
    res.json({
        version: RELEASE_ID,
        pool: APP_POOL,
        timestamp: new Date().toISOString(),
        status: 'healthy'
    });
});

// Health check endpoint
app.get('/healthz', (req, res) => {
    if (chaosMode === 'error') {
        return res.status(500).json({ status: 'unhealthy' });
    }
    res.json({ status: 'healthy', pool: APP_POOL });
});

// Chaos endpoints
app.post('/chaos/start', (req, res) => {
    const mode = req.query.mode || 'error';
    chaosMode = mode;
    res.json({ 
        message: `Chaos mode started: ${mode}`,
        pool: APP_POOL 
    });
});

app.post('/chaos/stop', (req, res) => {
    chaosMode = null;
    res.json({ 
        message: 'Chaos mode stopped',
        pool: APP_POOL 
    });
});

// Default endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Blue/Green Test App',
        version: RELEASE_ID,
        pool: APP_POOL,
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Release: ${RELEASE_ID}, Pool: ${APP_POOL}`);
});
