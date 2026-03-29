package app

import (
	"encoding/json"
	"net/http"

	"api-aggregator/pkg/shared"

	"github.com/gorilla/mux"
)

// Handlers handles HTTP requests
type Handlers struct {
	service *Service
	logger  *shared.Logger
}

// NewHandlers creates new HTTP handlers
func NewHandlers(service *Service, logger *shared.Logger) *Handlers {
	return &Handlers{
		service: service,
		logger:  logger,
	}
}

// RegisterRoutes registers all API routes
func (h *Handlers) RegisterRoutes(router *mux.Router) {
	api := router.PathPrefix("/api").Subrouter()

	// GitHub endpoints
	api.HandleFunc("/github/user/{username}", h.GetGitHubUser).Methods("GET")
	api.HandleFunc("/github/user/{username}/repos", h.GetGitHubRepos).Methods("GET")
	api.HandleFunc("/github/repo/{owner}/{repo}/readme", h.GetRepoReadme).Methods("GET")

	// Discord endpoints
	api.HandleFunc("/discord/user/{userID}", h.GetDiscordUser).Methods("GET")
	api.HandleFunc("/discord/guild/{guildID}", h.GetDiscordGuild).Methods("GET")

	// HackTheBox endpoints
	api.HandleFunc("/htb/profile", h.GetHTBProfile).Methods("GET")

	// Aggregated endpoint
	api.HandleFunc("/aggregate/{username}", h.GetAggregatedData).Methods("GET")
}

// GetGitHubUser handles GET /api/github/user/{username}
func (h *Handlers) GetGitHubUser(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	username := vars["username"]

	h.logger.Info("Handling GitHub user request for: " + username)

	user, err := h.service.GetGitHubUser(username)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, user, http.StatusOK)
}

// GetGitHubRepos handles GET /api/github/user/{username}/repos
func (h *Handlers) GetGitHubRepos(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	username := vars["username"]

	h.logger.Info("Handling GitHub repos request for: " + username)

	repos, err := h.service.GetGitHubRepos(username)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, repos, http.StatusOK)
}

// GetDiscordUser handles GET /api/discord/user/{userID}
func (h *Handlers) GetDiscordUser(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	userID := vars["userID"]

	h.logger.Info("Handling Discord user request for: " + userID)

	user, err := h.service.GetDiscordUser(userID)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, user, http.StatusOK)
}

// GetDiscordGuild handles GET /api/discord/guild/{guildID}
func (h *Handlers) GetDiscordGuild(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	guildID := vars["guildID"]

	h.logger.Info("Handling Discord guild request for: " + guildID)

	guild, err := h.service.GetDiscordGuild(guildID)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, guild, http.StatusOK)
}

// GetAggregatedData handles GET /api/aggregate/{username}
func (h *Handlers) GetAggregatedData(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	username := vars["username"]

	h.logger.Info("Handling aggregated data request for: " + username)

	data, err := h.service.GetAggregatedUserData(username)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, data, http.StatusOK)
}

// respondJSON sends a JSON response
func (h *Handlers) respondJSON(w http.ResponseWriter, data interface{}, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// GetRepoReadme handles GET /api/github/repo/{owner}/{repo}/readme
func (h *Handlers) GetRepoReadme(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	owner := vars["owner"]
	repo := vars["repo"]

	preview, err := h.service.GetRepoReadme(owner, repo)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, map[string]string{"preview": preview}, http.StatusOK)
}

// GetHTBProfile handles GET /api/htb/profile
func (h *Handlers) GetHTBProfile(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Handling HTB profile request")

	profile, err := h.service.GetHTBProfile()
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, profile, http.StatusOK)
}

// handleError sends an error response
func (h *Handlers) handleError(w http.ResponseWriter, err error, status int) {
	h.logger.Error("API Error: " + err.Error())
	h.respondJSON(w, map[string]string{"error": err.Error()}, status)
}
