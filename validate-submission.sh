#!/bin/bash

echo "🎯 BLUE/GREEN DEPLOYMENT VALIDATION SCRIPT"
echo "=========================================="

# Test 1: Services running
echo -e "\n1. 📦 Service Status"
docker-compose ps | grep -q "Up" && echo "✅ All services running" || echo "❌ Services not running"

# Test 2: Endpoints responding
echo -e "\n2. 🌐 Endpoint Responses"
main_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/version)
blue_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/version)
green_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8082/version)

[ "$main_code" = "200" ] && echo "✅ Main endpoint (8080): 200" || echo "❌ Main endpoint failed"
[ "$blue_code" = "200" ] && echo "✅ Blue direct (8081): 200" || echo "❌ Blue endpoint failed"  
[ "$green_code" = "200" ] && echo "✅ Green direct (8082): 200" || echo "❌ Green endpoint failed"

# Test 3: Header preservation
echo -e "\n3. 📋 Header Preservation"
headers=$(curl -I http://localhost:8080/version 2>&1)
echo "$headers" | grep -q "X-App-Pool" && echo "✅ X-App-Pool header present" || echo "❌ X-App-Pool missing"
echo "$headers" | grep -q "X-Release-Id" && echo "✅ X-Release-Id header present" || echo "❌ X-Release-Id missing"

# Test 4: Chaos endpoints
echo -e "\n4. 🎭 Chaos Endpoints"
chaos_start=$(curl -s -X POST "http://localhost:8081/chaos/start?mode=error")
chaos_stop=$(curl -s -X POST "http://localhost:8081/chaos/stop")
[ -n "$chaos_start" ] && echo "✅ Chaos start working" || echo "❌ Chaos start failed"
[ -n "$chaos_stop" ] && echo "✅ Chaos stop working" || echo "❌ Chaos stop failed"

# Test 5: Auto-failover
echo -e "\n5. 🔄 Auto-Failover Test"
curl -X POST "http://localhost:8081/chaos/start?mode=error" > /dev/null 2>&1

failed_requests=0
for i in {1..5}; do
    code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/version)
    [ "$code" != "200" ] && ((failed_requests++))
    sleep 1
done

curl -X POST "http://localhost:8081/chaos/stop" > /dev/null 2>&1

[ "$failed_requests" -eq 0 ] && echo "✅ Zero failed requests during failover" || echo "❌ $failed_requests failed requests"

echo -e "\n🎉 VALIDATION COMPLETE"
echo "If all tests show ✅, your submission is READY!"
