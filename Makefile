.PHONY: build run restart test clean docker-build docker-run

# Build the application
build:
	go build -o bin/api-aggregator ./cmd

# Run the application (loads .env automatically)
run:
	set -a && source .env && set +a && go run ./cmd

# Kill the process on :8080 and relaunch with latest code + .env
restart:
	@PID=$$(netstat -ano 2>/dev/null | grep "0.0.0.0:8080" | grep "LISTEN" | awk '{print $$5}' | head -1); \
	[ -n "$$PID" ] && powershell -Command "Stop-Process -Id $$PID -Force -ErrorAction SilentlyContinue" || true
	@sleep 2
	set -a && source .env && set +a && go run ./cmd

# Run tests
test:
	go test ./...

# Clean build artifacts
clean:
	rm -rf bin/

# Build Docker image
docker-build:
	docker build -f deployments/Dockerfile -t api-aggregator .

# Run with Docker Compose
docker-run:
	docker-compose -f deployments/docker-compose.yml up --build

# Run with Docker Compose in background
docker-run-bg:
	docker-compose -f deployments/docker-compose.yml up -d --build