#!/bin/bash

echo "=== Initial State ==="
echo -n "Pool: "
curl -s http://localhost:8080/version | grep -o '"status":"[^"]*"' || curl -I http://localhost:8080/version 2>&1 | grep "X-App-Pool"

echo "=== Starting chaos on Blue ==="
curl -X POST "http://localhost:8081/chaos/start?mode=error"

echo "=== Testing failover (10 requests) ==="
for i in {1..10}; do
    echo -n "Request $i: "
    response=$(curl -s -w " %{http_code}" http://localhost:8080/version)
    http_status=$(echo "$response" | awk '{print $NF}')
    
    # Check headers for pool information
    pool_header=$(curl -I http://localhost:8080/version 2>&1 | grep "X-App-Pool" | cut -d: -f2 | tr -d ' ')
    if [ -n "$pool_header" ]; then
        echo "Pool: $pool_header, Status: $http_status"
    else
        echo "Status: $http_status"
    fi
    sleep 1
done

echo "=== Stopping chaos ==="
curl -X POST http://localhost:8081/chaos/stop

echo "=== Final State ==="
sleep 3
echo -n "Pool: "
curl -I http://localhost:8080/version 2>&1 | grep "X-App-Pool" | cut -d: -f2 | tr -d ' '
