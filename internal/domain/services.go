package domain

// UserService defines the interface for GitHub user operations
type UserService interface {
	GetUserByUsername(username string) (*User, error)
	GetUserRepositories(username string) ([]Repository, error)
	GetRepoReadme(owner, repo string) (string, error)
}

// DiscordService defines the interface for Discord operations
type DiscordService interface {
	GetUserByID(userID string) (*User, error)
	GetGuildByID(guildID string) (*Guild, error)
}

// HTBService defines the interface for HackTheBox operations
type HTBService interface {
	GetProfile() (*HTBProfile, error)
}

// AggregatorService defines the interface for aggregating data from multiple services
type AggregatorService interface {
	GetAggregatedUserData(username string) (*AggregatedUserData, error)
}

// AggregatedUserData represents combined data from multiple services
type AggregatedUserData struct {
	User         *User        `json:"user"`
	Repositories []Repository `json:"repositories"`
	Guilds       []Guild      `json:"guilds"`
}
