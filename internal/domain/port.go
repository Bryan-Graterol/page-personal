package domain

// UserService defines the port for GitHub user operations.
type UserService interface {
	GetUserByUsername(username string) (*User, error)
	GetUserRepositories(username string) ([]Repository, error)
	GetRepoReadme(owner, repo string) (string, error)
}

// DiscordService defines the port for Discord operations.
type DiscordService interface {
	GetUserByID(userID string) (*User, error)
	GetGuildByID(guildID string) (*Guild, error)
}

// HTBService defines the port for HackTheBox operations.
type HTBService interface {
	GetProfile() (*HTBProfile, error)
}

// AggregatorService defines the port for aggregating data from multiple services.
type AggregatorService interface {
	GetAggregatedUserData(username string) (*AggregatedUserData, error)
}
