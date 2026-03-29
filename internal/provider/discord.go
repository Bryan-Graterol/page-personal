package provider

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

// DiscordClient implements the domain.DiscordService port for the Discord API.
type DiscordClient struct {
	token  string
	client *http.Client
	logger *shared.Logger
}

// NewDiscordClient creates a new Discord API client.
func NewDiscordClient(token string, logger *shared.Logger) *DiscordClient {
	return &DiscordClient{
		token: token,
		client: &http.Client{
			Timeout: 10 * time.Second,
		},
		logger: logger,
	}
}

// discordUserResponse maps the Discord API user response.
type discordUserResponse struct {
	ID            string `json:"id"`
	Username      string `json:"username"`
	GlobalName    string `json:"global_name"`
	Avatar        string `json:"avatar"`
	Discriminator string `json:"discriminator"`
}

// discordGuildResponse maps the Discord API guild response.
type discordGuildResponse struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	OwnerID     string `json:"owner_id"`
	MemberCount int    `json:"approximate_member_count"`
}

// GetUserByID fetches a Discord user's basic info and avatar by user ID.
func (d *DiscordClient) GetUserByID(userID string) (*domain.User, error) {
	url := fmt.Sprintf("https://discord.com/api/v10/users/%s", userID)

	var raw discordUserResponse
	if err := d.makeRequest(url, &raw); err != nil {
		return nil, err
	}

	avatarURL := ""
	if raw.Avatar != "" {
		avatarURL = fmt.Sprintf("https://cdn.discordapp.com/avatars/%s/%s.webp?size=256", raw.ID, raw.Avatar)
	}

	displayName := raw.GlobalName
	if displayName == "" {
		displayName = raw.Username
	}

	return &domain.User{
		ID:       raw.ID,
		Username: raw.Username,
		Name:     displayName,
		Avatar:   avatarURL,
		Service:  "discord",
	}, nil
}

// GetGuildByID fetches guild data from the Discord API.
func (d *DiscordClient) GetGuildByID(guildID string) (*domain.Guild, error) {
	url := fmt.Sprintf("https://discord.com/api/v10/guilds/%s?with_counts=true", guildID)

	var raw discordGuildResponse
	if err := d.makeRequest(url, &raw); err != nil {
		return nil, err
	}

	return &domain.Guild{
		ID:          raw.ID,
		Name:        raw.Name,
		Description: raw.Description,
		MemberCount: raw.MemberCount,
	}, nil
}

// makeRequest performs an authenticated HTTP GET request to the Discord API.
func (d *DiscordClient) makeRequest(url string, v interface{}) error {
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return err
	}

	req.Header.Set("Authorization", "Bot "+d.token)
	req.Header.Set("Content-Type", "application/json")

	resp, err := d.client.Do(req)
	if err != nil {
		d.logger.Error("Discord API request failed: " + err.Error())
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("Discord API returned status %d", resp.StatusCode)
	}

	return json.NewDecoder(resp.Body).Decode(v)
}
