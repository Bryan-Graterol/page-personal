package configs

import (
	"os"
)

// Config holds all configuration for the application
type Config struct {
	GitHubToken    string
	DiscordToken   string
	DiscordUserID  string
	HTBToken       string
	Port           string
	Host           string
}

// Load loads configuration from environment variables
func Load() *Config {
	return &Config{
		GitHubToken:   getEnv("GITHUB_TOKEN", ""),
		DiscordToken:  getEnv("DISCORD_TOKEN", ""),
		DiscordUserID: getEnv("DISCORD_USER_ID", ""),
		HTBToken:      getEnv("HTB_TOKEN", ""),
		Port:          getEnv("PORT", "8080"),
		Host:          getEnv("HOST", "localhost"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
