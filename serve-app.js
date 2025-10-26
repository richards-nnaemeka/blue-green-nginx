// This will be used by the simple HTTP server
module.exports = {
    "/version": {
        status: 200,
        headers: {
            'Content-Type': 'application/json',
            'X-App-Pool': process.env.APP_POOL || 'unknown',
            'X-Release-Id': process.env.RELEASE_ID || 'unknown'
        },
        body: JSON.stringify({
            version: process.env.RELEASE_ID || 'unknown',
            pool: process.env.APP_POOL || 'unknown',
            timestamp: new Date().toISOString()
        })
    },
    "/healthz": {
        status: 200,
        headers: {
            'Content-Type': 'application/json',
            'X-App-Pool': process.env.APP_POOL || 'unknown'
        },
        body: JSON.stringify({
            status: 'healthy',
            pool: process.env.APP_POOL || 'unknown'
        })
    }
};
