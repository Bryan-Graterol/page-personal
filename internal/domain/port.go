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

// NotionService defines the port for Notion operations.
type NotionService interface {
	GetCurrentBudget() (*NotionBudget, error)
	GetExpensesByMonth(month string, year int) ([]NotionExpense, error)
	GetFinanceSummary(month string, year int) (*NotionFinanceSummary, error)
}

// AggregatorService defines the port for aggregating data from multiple services.
type AggregatorService interface {
	GetAggregatedUserData(username string) (*AggregatedUserData, error)
}
