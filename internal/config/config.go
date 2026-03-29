package config

import (
	"os"
)

// Config holds all configuration for the application.
type Config struct {
	GitHubToken      string
	DiscordToken     string
	DiscordUserID    string
	HTBToken         string
	NotionToken      string
	NotionBudgetDBID string
	Port             string
	Host             string
	AuthPassword     string
}

// Load loads configuration from environment variables.
func Load() *Config {
	return &Config{
		GitHubToken:      getEnv("GITHUB_TOKEN", ""),
		DiscordToken:     getEnv("DISCORD_TOKEN", ""),
		DiscordUserID:    getEnv("DISCORD_USER_ID", ""),
		HTBToken:         getEnv("HTB_TOKEN", ""),
		NotionToken:      getEnv("NOTION_TOKEN", ""),
		NotionBudgetDBID: getEnv("NOTION_BUDGET_DB_ID", ""),
		Port:             getEnv("PORT", "8080"),
		Host:             getEnv("HOST", "localhost"),
		AuthPassword:     getEnv("AUTH_PASSWORD", ""),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
