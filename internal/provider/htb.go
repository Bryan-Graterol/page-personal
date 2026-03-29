package provider

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

const htbBase = "https://labs.hackthebox.com"

// HTBClient implements the domain.HTBService port for the HackTheBox API.
type HTBClient struct {
	token  string
	client *http.Client
	logger *shared.Logger
}

// NewHTBClient creates a new HackTheBox API client.
func NewHTBClient(token string, logger *shared.Logger) *HTBClient {
	return &HTBClient{
		token: token,
		client: &http.Client{
			Timeout: 10 * time.Second,
		},
		logger: logger,
	}
}

// htbUserInfoResponse maps GET /api/v4/user/info
type htbUserInfoResponse struct {
	Info struct {
		ID   int    `json:"id"`
		Name string `json:"name"`
	} `json:"info"`
}

// htbProfileResponse maps GET /api/v4/user/profile/basic/{id}
type htbProfileResponse struct {
	Profile struct {
		ID           int    `json:"id"`
		Name         string `json:"name"`
		Avatar       string `json:"avatar"`
		Rank         string `json:"rank"`
		Points       int    `json:"points"`
		Ranking      int    `json:"ranking"`
		UserOwns     int    `json:"user_owns"`
		SystemOwns   int    `json:"system_owns"`
		UserBloods   int    `json:"user_bloods"`
		SystemBloods int    `json:"system_bloods"`
		Respects     int    `json:"respects"`
		CountryName  string `json:"country_name"`
	} `json:"profile"`
}

// GetProfile fetches the authenticated user's full HTB profile.
func (h *HTBClient) GetProfile() (*domain.HTBProfile, error) {
	// Step 1: get user ID from /user/info.
	var info htbUserInfoResponse
	if err := h.makeRequest("/api/v4/user/info", &info); err != nil {
		return nil, fmt.Errorf("HTB user/info: %w", err)
	}

	// Step 2: get full profile with the resolved ID.
	var p htbProfileResponse
	if err := h.makeRequest(fmt.Sprintf("/api/v4/user/profile/basic/%d", info.Info.ID), &p); err != nil {
		return nil, fmt.Errorf("HTB profile/basic: %w", err)
	}

	avatar := p.Profile.Avatar
	if avatar != "" && !strings.HasPrefix(avatar, "http") {
		avatar = htbBase + "/" + strings.TrimPrefix(avatar, "/")
	}

	return &domain.HTBProfile{
		ID:           p.Profile.ID,
		Name:         p.Profile.Name,
		Avatar:       avatar,
		Rank:         p.Profile.Rank,
		Points:       p.Profile.Points,
		Ranking:      p.Profile.Ranking,
		UserOwns:     p.Profile.UserOwns,
		SystemOwns:   p.Profile.SystemOwns,
		UserBloods:   p.Profile.UserBloods,
		SystemBloods: p.Profile.SystemBloods,
		Respects:     p.Profile.Respects,
		Country:      p.Profile.CountryName,
	}, nil
}

// makeRequest performs an authenticated HTTP GET request to the HTB API.
func (h *HTBClient) makeRequest(path string, v interface{}) error {
	req, err := http.NewRequest("GET", htbBase+path, nil)
	if err != nil {
		return err
	}

	req.Header.Set("Authorization", "Bearer "+h.token)
	req.Header.Set("Accept", "application/json")

	resp, err := h.client.Do(req)
	if err != nil {
		h.logger.Error("HTB API request failed: " + err.Error())
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("HTB API returned status %d", resp.StatusCode)
	}

	return json.NewDecoder(resp.Body).Decode(v)
}
