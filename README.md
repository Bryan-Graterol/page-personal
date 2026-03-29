# page-personal

Personal portfolio backend that aggregates data from GitHub, Discord, HackTheBox, and Notion into a single API, served alongside a static HTML/CSS/JS frontend.

## Stack

| Layer       | Technology                               |
|-------------|------------------------------------------|
| Language    | Go 1.21                                  |
| HTTP Router | Gorilla Mux                              |
| Logger      | Logrus (JSON output)                     |
| GitHub API  | REST v3 — user profile and repositories |
| Discord API | REST v10 — user and guild info           |
| HTB API     | HackTheBox Labs REST v4 — user profile  |
| Notion API  | Notion REST v1 — budget and expenses    |

## Project Structure

```
page-personal/
├── cmd/
│   └── server/
│       └── main.go           # Entry point: loads config, starts server
├── internal/
│   ├── config/
│   │   └── config.go         # Loads environment variables into Config struct
│   ├── server/
│   │   ├── server.go         # HTTP server struct, constructor, Run(), CORS middleware
│   │   └── routes.go         # Registers all API and static file routes
│   ├── handler/
│   │   └── handler.go        # HTTP request handlers (JSON encoding, error responses)
│   ├── service/
│   │   ├── service.go        # Application business logic, orchestrates providers
│   │   └── service_test.go   # Unit tests using mock providers
│   ├── domain/
│   │   ├── model.go          # Domain types (User, Repository, HTBProfile, etc.)
│   │   └── port.go           # Service interfaces (ports for dependency injection)
│   ├── provider/
│   │   ├── github.go         # GitHub API client (implements domain.UserService)
│   │   ├── discord.go        # Discord API client (implements domain.DiscordService)
│   │   ├── htb.go            # HackTheBox API client (implements domain.HTBService)
│   │   └── notion.go         # Notion API client (implements domain.NotionService)
│   └── shared/
│       ├── logger.go         # Logrus logger wrapper
│       └── errors.go         # Shared error types and sentinel errors
├── web/
│   ├── index.html            # Frontend entry point
│   ├── app.js                # Frontend logic
│   └── style.css             # Styles
├── .env.example              # Environment variable template
└── go.mod
```

## Configuration

Copy `.env.example` to `.env` and fill in the values before running.

| Variable              | Description                                                          | Example                   |
|-----------------------|----------------------------------------------------------------------|---------------------------|
| `GITHUB_TOKEN`        | GitHub Personal Access Token (github.com/settings/tokens)           | `ghp_xxxxxxxxxxxx`        |
| `DISCORD_TOKEN`       | Discord Bot Token (discord.com/developers/applications)              | `MTxxxxxxxxxxxxxxxx`      |
| `DISCORD_USER_ID`     | Your Discord User ID (requires Developer Mode)                       | `123456789012345678`      |
| `HTB_TOKEN`           | HackTheBox App Token (Settings > API Key)                            | `eyJhbGci...`             |
| `NOTION_TOKEN`        | Notion Integration Token (notion.so/my-integrations)                | `secret_xxxxxxxxxxxxxx`   |
| `NOTION_BUDGET_DB_ID` | Notion Budget Database ID (from the database page URL)               | `xxxxxxxxxxxxxxxxxxxxxxx` |
| `PORT`                | HTTP port the server listens on                                      | `8080`                    |
| `HOST`                | Bind address (`localhost` for local, `0.0.0.0` for network access)  | `localhost`               |

## Running Locally

```bash
# 1. Copy and fill in environment variables
cp .env.example .env

# 2. Load them into your shell (Linux/macOS)
export $(cat .env | xargs)

# 3. Run the server
go run ./cmd/server

# The API and frontend are available at http://localhost:8080
```

To run the tests:

```bash
go test ./...
```

## API Endpoints

All API routes are prefixed with `/api`. The frontend is served from `/`.

| Method | Path                                     | Description                                     |
|--------|------------------------------------------|-------------------------------------------------|
| GET    | `/api/github/user/{username}`            | GitHub user profile                             |
| GET    | `/api/github/user/{username}/repos`      | Public repositories for a GitHub user           |
| GET    | `/api/github/repo/{owner}/{repo}/readme` | Plain-text preview of a repository README       |
| GET    | `/api/discord/user/{userID}`             | Discord user info and avatar                    |
| GET    | `/api/discord/guild/{guildID}`           | Discord guild (server) info                     |
| GET    | `/api/htb/profile`                       | HackTheBox profile for the authenticated token  |
| GET    | `/api/notion/finance`                    | Finance summary (budget + expenses) for a month |
| GET    | `/api/aggregate/{username}`              | Aggregated GitHub user profile and repositories |

### Query Parameters

`GET /api/notion/finance`

| Parameter | Type   | Default       | Description                          |
|-----------|--------|---------------|--------------------------------------|
| `month`   | string | Current month | Month name in Spanish (e.g. `Marzo`) |
| `year`    | int    | Current year  | Four-digit year (e.g. `2026`)        |
