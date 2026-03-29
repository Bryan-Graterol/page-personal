package main

import (
	"log"

	"api-aggregator/internal/config"
	"api-aggregator/internal/server"
	"api-aggregator/internal/shared"
)

func main() {
	cfg := config.Load()
	logger := shared.NewLogger()

	srv := server.New(cfg, logger)

	addr := cfg.Host + ":" + cfg.Port
	if err := srv.Run(addr); err != nil {
		log.Fatal(err)
	}
}
