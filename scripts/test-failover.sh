#!/bin/bash

echo "=== Initial State (should be Blue) ==="
curl -s http://localhost:8080/version | jq -r '.pool'

echo "=== Starting chaos on Blue ==="
curl -X POST "http://localhost:8081/chaos/start?mode=error"

echo "=== Testing failover (10 requests) ==="
for i in {1..10}; do
    response=$(curl -s -w "\\nHTTP_STATUS:%{http_code}" http://localhost:8080/version)
    http_status=$(echo "$response" | grep -o 'HTTP_STATUS:[0-9]*' | cut -d: -f2)
    pool=$(echo "$response" | grep -o '"pool":"[^"]*"' | cut -d'"' -f4 || echo "unknown")
    echo "Request $i: Status=$http_status, Pool=$pool"
    sleep 1
done

echo "=== Stopping chaos ==="
curl -X POST http://localhost:8081/chaos/stop

echo "=== Final State ==="
curl -s http://localhost:8080/version | jq -r '.pool'
