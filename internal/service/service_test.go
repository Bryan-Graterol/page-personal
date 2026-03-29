package service

import (
	"testing"

	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

// MockGitHubClient is a mock implementation of UserService.
type MockGitHubClient struct{}

func (m *MockGitHubClient) GetUserByUsername(username string) (*domain.User, error) {
	return &domain.User{
		ID:       "123",
		Username: username,
		Name:     "Test User",
		Service:  "github",
	}, nil
}

func (m *MockGitHubClient) GetRepoReadme(owner, repo string) (string, error) {
	return "This is a test README preview.", nil
}

func (m *MockGitHubClient) GetUserRepositories(username string) ([]domain.Repository, error) {
	return []domain.Repository{
		{
			ID:      1,
			Name:    "test-repo",
			HTMLURL: "https://github.com/testuser/test-repo",
		},
	}, nil
}

// MockDiscordClient is a mock implementation of DiscordService.
type MockDiscordClient struct{}

func (m *MockDiscordClient) GetUserByID(userID string) (*domain.User, error) {
	return &domain.User{
		ID:       userID,
		Username: "testuser",
		Name:     "Test User",
		Avatar:   "https://cdn.discordapp.com/avatars/123/abc.webp",
		Service:  "discord",
	}, nil
}

func (m *MockDiscordClient) GetGuildByID(guildID string) (*domain.Guild, error) {
	return &domain.Guild{
		ID:   guildID,
		Name: "Test Guild",
	}, nil
}

// MockHTBClient is a mock implementation of HTBService.
type MockHTBClient struct{}

func (m *MockHTBClient) GetProfile() (*domain.HTBProfile, error) {
	return &domain.HTBProfile{
		ID:      1,
		Name:    "testuser",
		Rank:    "Hacker",
		Points:  100,
		Ranking: 9999,
	}, nil
}

// MockNotionClient is a mock implementation of NotionService.
type MockNotionClient struct{}

func (m *MockNotionClient) GetCurrentBudget() (*domain.NotionBudget, error) {
	return &domain.NotionBudget{
		ID:     "test-budget",
		Title:  "Marzo / 2026",
		Salary: 2000,
		Month:  "Marzo",
		Year:   2026,
	}, nil
}

func (m *MockNotionClient) GetExpensesByMonth(month string, year int) ([]domain.NotionExpense, error) {
	return []domain.NotionExpense{
		{ID: "1", Name: "Arriendo", Category: "Arriendo", Amount: 500, Month: month, Year: year},
	}, nil
}

func (m *MockNotionClient) GetFinanceSummary(month string, year int) (*domain.NotionFinanceSummary, error) {
	return &domain.NotionFinanceSummary{
		Budget: &domain.NotionBudget{Salary: 2000, Month: month, Year: year},
		Expenses: []domain.NotionExpense{
			{Name: "Arriendo", Category: "Arriendo", Amount: 500},
		},
		TotalByCategory: map[string]float64{"Arriendo": 500},
		TotalExpenses:   500,
		TotalIncome:     0,
	}, nil
}

func TestService_GetAggregatedUserData(t *testing.T) {
	logger := shared.NewLogger()
	svc := NewService(&MockGitHubClient{}, &MockDiscordClient{}, &MockHTBClient{}, &MockNotionClient{}, logger)

	data, err := svc.GetAggregatedUserData("testuser")
	if err != nil {
		t.Fatalf("Expected no error, got %v", err)
	}

	if data.User.Username != "testuser" {
		t.Errorf("Expected username 'testuser', got %s", data.User.Username)
	}

	if len(data.Repositories) != 1 {
		t.Errorf("Expected 1 repository, got %d", len(data.Repositories))
	}

	if data.Repositories[0].HTMLURL == "" {
		t.Error("Expected repository to have HTMLURL")
	}
}

func TestService_GetDiscordUser(t *testing.T) {
	logger := shared.NewLogger()
	svc := NewService(&MockGitHubClient{}, &MockDiscordClient{}, &MockHTBClient{}, &MockNotionClient{}, logger)

	user, err := svc.GetDiscordUser("123456789")
	if err != nil {
		t.Fatalf("Expected no error, got %v", err)
	}

	if user.Service != "discord" {
		t.Errorf("Expected service 'discord', got %s", user.Service)
	}

	if user.Avatar == "" {
		t.Error("Expected user to have an avatar URL")
	}
}
