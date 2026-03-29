package server

import (
	"net/http"

	"api-aggregator/internal/config"
	"api-aggregator/internal/handler"
	"api-aggregator/internal/provider"
	"api-aggregator/internal/service"
	"api-aggregator/internal/shared"

	"github.com/gorilla/mux"
)

// Server holds the HTTP router and all dependencies.
type Server struct {
	router  *mux.Router
	handler *handler.Handler
	logger  *shared.Logger
}

// New creates a new Server, wires all dependencies, and registers routes.
func New(cfg *config.Config, logger *shared.Logger) *Server {
	githubClient := provider.NewGitHubClient(cfg.GitHubToken, logger)
	discordClient := provider.NewDiscordClient(cfg.DiscordToken, logger)
	htbClient := provider.NewHTBClient(cfg.HTBToken, logger)
	notionClient := provider.NewNotionClient(cfg.NotionToken, cfg.NotionBudgetDBID, logger)

	svc := service.NewService(githubClient, discordClient, htbClient, notionClient, logger, cfg.AuthPassword)
	h := handler.New(svc, logger)

	router := mux.NewRouter()
	router.Use(corsMiddleware)

	s := &Server{
		router:  router,
		handler: h,
		logger:  logger,
	}

	s.registerRoutes()

	return s
}

// Run starts the HTTP server on the given address.
func (s *Server) Run(addr string) error {
	s.logger.Info("Server running on http://" + addr)
	return http.ListenAndServe(addr, s.router)
}

// corsMiddleware sets permissive CORS headers for all responses.
func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
