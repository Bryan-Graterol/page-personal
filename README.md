# Personal Page

A small personal portfolio page backed by a Go API that pulls live data from GitHub, Discord, and HackTheBox to display on a static frontend.

## Overview

The backend is a lightweight REST API built with Go that aggregates data from external services. The frontend is a simple HTML/CSS/JS page that consumes that API. Together they power a personal profile page that stays up to date without manual edits.

## Stack

- **Backend**: Go 1.21, [gorilla/mux](https://github.com/gorilla/mux), [logrus](https://github.com/sirupsen/logrus)
- **Frontend**: Vanilla HTML + CSS + JavaScript (`web/`)
- **External APIs**: GitHub, Discord, HackTheBox

## Architecture

Follows clean architecture principles:

- `cmd/` — entry point
- `internal/domain/` — core entities and interfaces
- `internal/app/` — use cases and application services
- `internal/infrastructure/` — external API clients and adapters
- `web/` — static frontend

## Getting Started

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your API keys
3. Run `go mod tidy`
4. Start the server: `./start.ps1` (Windows) or `go run cmd/main.go`

## API Endpoints

- `GET /api/github/user/{username}` — GitHub user info
- `GET /api/discord/guild/{guildID}` — Discord guild info
- `GET /api/aggregate/{username}` — Aggregated profile data

## Deployment

See `deployments/` for Docker configuration.

## Notes

- Stop server: `Stop-Process -Id (Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue).OwningProcess -Force -ErrorAction SilentlyContinue`
- Start server: `./start.ps1`
