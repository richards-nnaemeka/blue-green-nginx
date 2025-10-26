#!/bin/bash

echo "=== Initial State ==="
echo -n "Pool: "
curl -s http://localhost:8080/version | grep -o '"pool":"[^"]*"'

echo "=== Starting chaos on Blue ==="
curl -X POST "http://localhost:8081/chaos/start?mode=error"

echo "=== Testing failover (10 requests) ==="
for i in {1..10}; do
    echo -n "Request $i: "
    response=$(curl -s -w " %{http_code}" http://localhost:8080/version)
    pool=$(echo "$response" | grep -o '"pool":"[^"]*"' | cut -d'"' -f4)
    status_code=$(echo "$response" | awk '{print $NF}')
    echo "Pool: $pool, Status: $status_code"
    sleep 1
done

echo "=== Stopping chaos ==="
curl -X POST http://localhost:8081/chaos/stop

echo "=== Final State ==="
sleep 3
echo -n "Pool: "
curl -s http://localhost:8080/version | grep -o '"pool":"[^"]*"'
