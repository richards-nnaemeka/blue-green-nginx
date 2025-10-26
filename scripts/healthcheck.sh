#!/bin/bash
echo "Checking service health..."
for i in {1..10}; do
    if curl -f http://localhost:8080/healthz; then
        echo "Service is healthy!"
        exit 0
    fi
    sleep 2
done
echo "Service health check failed"
exit 1
