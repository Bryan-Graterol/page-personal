package server

import "net/http"

// registerRoutes registers all API and static file routes on the server's router.
func (s *Server) registerRoutes() {
	api := s.router.PathPrefix("/api").Subrouter()

	// Auth endpoints
	api.HandleFunc("/auth/verify", s.handler.VerifyAuth).Methods("POST")

	// GitHub endpoints
	api.HandleFunc("/github/user/{username}", s.handler.GetGitHubUser).Methods("GET")
	api.HandleFunc("/github/user/{username}/repos", s.handler.GetGitHubRepos).Methods("GET")
	api.HandleFunc("/github/repo/{owner}/{repo}/readme", s.handler.GetRepoReadme).Methods("GET")

	// Discord endpoints
	api.HandleFunc("/discord/user/{userID}", s.handler.GetDiscordUser).Methods("GET")
	api.HandleFunc("/discord/guild/{guildID}", s.handler.GetDiscordGuild).Methods("GET")

	// HackTheBox endpoints
	api.HandleFunc("/htb/profile", s.handler.GetHTBProfile).Methods("GET")

	// Notion endpoints
	api.HandleFunc("/notion/finance", s.handler.GetNotionFinanceSummary).Methods("GET")

	// Aggregated endpoint
	api.HandleFunc("/aggregate/{username}", s.handler.GetAggregatedData).Methods("GET")

	// Frontend static files
	s.router.PathPrefix("/").Handler(http.FileServer(http.Dir("./web")))
}
