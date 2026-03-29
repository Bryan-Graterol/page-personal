package domain

import "time"

// User represents a user from external services.
type User struct {
	ID          string `json:"id"`
	Username    string `json:"username"`
	Name        string `json:"name"`
	Email       string `json:"email,omitempty"`
	Avatar      string `json:"avatar"`
	Bio         string `json:"bio,omitempty"`
	ProfileURL  string `json:"profile_url,omitempty"`
	PublicRepos int    `json:"public_repos,omitempty"`
	Service     string `json:"service"`
}

// Repository represents a GitHub repository.
type Repository struct {
	ID          int       `json:"id"`
	Name        string    `json:"name"`
	FullName    string    `json:"full_name"`
	Description string    `json:"description"`
	HTMLURL     string    `json:"html_url"`
	Language    string    `json:"language"`
	Stars       int       `json:"stars"`
	Forks       int       `json:"forks"`
	Fork        bool      `json:"fork"`
	Private     bool      `json:"private"`
	Owner       User      `json:"owner"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// Guild represents a Discord guild.
type Guild struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Owner       User      `json:"owner"`
	MemberCount int       `json:"member_count"`
	CreatedAt   time.Time `json:"created_at"`
}

// HTBProfile represents a HackTheBox user profile.
type HTBProfile struct {
	ID           int    `json:"id"`
	Name         string `json:"name"`
	Avatar       string `json:"avatar"`
	Rank         string `json:"rank"`
	Points       int    `json:"points"`
	Ranking      int    `json:"ranking"`
	UserOwns     int    `json:"user_owns"`
	SystemOwns   int    `json:"system_owns"`
	UserBloods   int    `json:"user_bloods"`
	SystemBloods int    `json:"system_bloods"`
	Respects     int    `json:"respects"`
	Country      string `json:"country"`
}

// NotionExpense represents a single expense from Notion.
type NotionExpense struct {
	ID        string  `json:"id"`
	Name      string  `json:"name"`
	Category  string  `json:"category"`
	Detail    string  `json:"detail"`
	Amount    float64 `json:"amount"`
	Month     string  `json:"month"`
	Year      int     `json:"year"`
	Date      string  `json:"date"`
	IsIncome  bool    `json:"is_income"`
	Status    string  `json:"status"`
	Recurring bool    `json:"recurring"`
	Notes     string  `json:"notes"`
}

// NotionBudget represents a monthly budget from Notion.
type NotionBudget struct {
	ID         string  `json:"id"`
	Title      string  `json:"title"`
	Salary     float64 `json:"salary"`
	Month      string  `json:"month"`
	Year       int     `json:"year"`
	TotalSpent float64 `json:"total_spent"`
	NetMoney   float64 `json:"net_money"`
}

// NotionFinanceSummary combines budget and expenses for a month.
type NotionFinanceSummary struct {
	Budget          *NotionBudget      `json:"budget"`
	Expenses        []NotionExpense    `json:"expenses"`
	TotalByCategory map[string]float64 `json:"total_by_category"`
	TotalExpenses   float64            `json:"total_expenses"`
	TotalIncome     float64            `json:"total_income"`
}

// AggregatedUserData represents combined data from multiple services.
type AggregatedUserData struct {
	User         *User        `json:"user"`
	Repositories []Repository `json:"repositories"`
	Guilds       []Guild      `json:"guilds"`
}

// APIResponse represents a generic API response.
type APIResponse struct {
	Data  interface{} `json:"data"`
	Error error       `json:"error,omitempty"`
}
