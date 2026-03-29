package main

import (
	"log"
	"net/http"

	"api-aggregator/configs"
	"api-aggregator/internal/app"
	"api-aggregator/internal/infrastructure"
	"api-aggregator/pkg/shared"

	"github.com/gorilla/mux"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	cfg := configs.Load()
	logger := shared.NewLogger()

	githubClient := infrastructure.NewGitHubClient(cfg.GitHubToken, logger)
	discordClient := infrastructure.NewDiscordClient(cfg.DiscordToken, logger)
	htbClient := infrastructure.NewHTBClient(cfg.HTBToken, logger)

	appService := app.NewService(githubClient, discordClient, htbClient, logger)
	handlers := app.NewHandlers(appService, logger)

	router := mux.NewRouter()
	router.Use(corsMiddleware)

	// API routes
	handlers.RegisterRoutes(router)

	// Frontend static files
	router.PathPrefix("/").Handler(http.FileServer(http.Dir("./web")))

	addr := cfg.Host + ":" + cfg.Port
	logger.Info("Server running on http://" + addr)
	log.Fatal(http.ListenAndServe(addr, router))
}
