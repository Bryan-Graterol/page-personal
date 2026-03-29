package handler

import (
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"api-aggregator/internal/service"
	"api-aggregator/internal/shared"

	"github.com/gorilla/mux"
)

// Handler handles HTTP requests.
type Handler struct {
	service *service.Service
	logger  *shared.Logger
}

// New creates new HTTP handlers.
func New(svc *service.Service, logger *shared.Logger) *Handler {
	return &Handler{
		service: svc,
		logger:  logger,
	}
}

// GetGitHubUser handles GET /api/github/user/{username}
func (h *Handler) GetGitHubUser(w http.ResponseWriter, r *http.Request) {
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
func (h *Handler) GetGitHubRepos(w http.ResponseWriter, r *http.Request) {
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

// GetRepoReadme handles GET /api/github/repo/{owner}/{repo}/readme
func (h *Handler) GetRepoReadme(w http.ResponseWriter, r *http.Request) {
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

// GetDiscordUser handles GET /api/discord/user/{userID}
func (h *Handler) GetDiscordUser(w http.ResponseWriter, r *http.Request) {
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
func (h *Handler) GetDiscordGuild(w http.ResponseWriter, r *http.Request) {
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

// GetHTBProfile handles GET /api/htb/profile
func (h *Handler) GetHTBProfile(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Handling HTB profile request")

	profile, err := h.service.GetHTBProfile()
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, profile, http.StatusOK)
}

// GetNotionFinanceSummary handles GET /api/notion/finance?month=Marzo&year=2026
func (h *Handler) GetNotionFinanceSummary(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Handling Notion finance summary request")

	now := time.Now()
	month := r.URL.Query().Get("month")
	yearStr := r.URL.Query().Get("year")

	if month == "" {
		months := []string{
			"", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
			"Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
		}
		month = months[now.Month()]
	}

	year := now.Year()
	if yearStr != "" {
		if parsed, err := strconv.Atoi(yearStr); err == nil {
			year = parsed
		}
	}

	summary, err := h.service.GetNotionFinanceSummary(month, year)
	if err != nil {
		h.handleError(w, err, http.StatusInternalServerError)
		return
	}

	h.respondJSON(w, summary, http.StatusOK)
}

// GetAggregatedData handles GET /api/aggregate/{username}
func (h *Handler) GetAggregatedData(w http.ResponseWriter, r *http.Request) {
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

// respondJSON sends a JSON response.
func (h *Handler) respondJSON(w http.ResponseWriter, data interface{}, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

// handleError sends an error response.
func (h *Handler) handleError(w http.ResponseWriter, err error, status int) {
	h.logger.Error("API Error: " + err.Error())
	h.respondJSON(w, map[string]string{"error": err.Error()}, status)
}

// VerifyAuth handles POST /api/auth/verify
func (h *Handler) VerifyAuth(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Password string `json:"password"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.handleError(w, err, http.StatusBadRequest)
		return
	}

	expectedPassword := h.service.GetAuthPassword()
	if expectedPassword == "" || req.Password == expectedPassword {
		h.respondJSON(w, map[string]bool{"valid": true}, http.StatusOK)
		return
	}

	h.respondJSON(w, map[string]bool{"valid": false}, http.StatusUnauthorized)
}
