package service

import (
	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

// Service implements the application business logic.
type Service struct {
	githubClient  domain.UserService
	discordClient domain.DiscordService
	htbClient     domain.HTBService
	logger        *shared.Logger
}

// NewService creates a new application service.
func NewService(githubClient domain.UserService, discordClient domain.DiscordService, htbClient domain.HTBService, logger *shared.Logger) *Service {
	return &Service{
		githubClient:  githubClient,
		discordClient: discordClient,
		htbClient:     htbClient,
		logger:        logger,
	}
}

// GetAggregatedUserData aggregates GitHub user data.
func (s *Service) GetAggregatedUserData(username string) (*domain.AggregatedUserData, error) {
	s.logger.Info("Aggregating user data for: " + username)

	user, err := s.githubClient.GetUserByUsername(username)
	if err != nil {
		s.logger.Error("Failed to get GitHub user: " + err.Error())
		return nil, err
	}

	repos, err := s.githubClient.GetUserRepositories(username)
	if err != nil {
		s.logger.Warn("Failed to get repositories: " + err.Error())
		repos = []domain.Repository{}
	}

	return &domain.AggregatedUserData{
		User:         user,
		Repositories: repos,
		Guilds:       []domain.Guild{},
	}, nil
}

// GetGitHubUser gets user data from GitHub.
func (s *Service) GetGitHubUser(username string) (*domain.User, error) {
	return s.githubClient.GetUserByUsername(username)
}

// GetGitHubRepos gets repositories for a GitHub user.
func (s *Service) GetGitHubRepos(username string) ([]domain.Repository, error) {
	return s.githubClient.GetUserRepositories(username)
}

// GetRepoReadme returns a plain-text preview of a repo's README.
func (s *Service) GetRepoReadme(owner, repo string) (string, error) {
	return s.githubClient.GetRepoReadme(owner, repo)
}

// GetDiscordUser gets a Discord user's basic info and avatar by user ID.
func (s *Service) GetDiscordUser(userID string) (*domain.User, error) {
	return s.discordClient.GetUserByID(userID)
}

// GetDiscordGuild gets guild data from Discord.
func (s *Service) GetDiscordGuild(guildID string) (*domain.Guild, error) {
	return s.discordClient.GetGuildByID(guildID)
}

// GetHTBProfile gets the authenticated user's HackTheBox profile.
func (s *Service) GetHTBProfile() (*domain.HTBProfile, error) {
	return s.htbClient.GetProfile()
}
