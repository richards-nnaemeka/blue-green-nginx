#!/bin/bash
echo "Starting chaos test on Blue (port 8081)..."
curl -X POST http://localhost:8081/chaos/start?mode=error

echo "Waiting 3 seconds for failover..."
sleep 3

echo "Testing main endpoint (should now route to Green)..."
for i in {1..10}; do
    curl -s http://localhost:8080/version | grep -o '"pool":"[^"]*"'
    sleep 1
done

echo "Stopping chaos..."
curl -X POST http://localhost:8081/chaos/stop
