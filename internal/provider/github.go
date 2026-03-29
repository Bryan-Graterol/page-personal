package provider

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"time"

	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

// GitHubClient implements the domain.UserService port for the GitHub API.
type GitHubClient struct {
	token  string
	client *http.Client
	logger *shared.Logger
}

// NewGitHubClient creates a new GitHub API client.
func NewGitHubClient(token string, logger *shared.Logger) *GitHubClient {
	return &GitHubClient{
		token: token,
		client: &http.Client{
			Timeout: 10 * time.Second,
		},
		logger: logger,
	}
}

// githubUserResponse maps the GitHub API user response.
type githubUserResponse struct {
	ID          int    `json:"id"`
	Login       string `json:"login"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	AvatarURL   string `json:"avatar_url"`
	HTMLURL     string `json:"html_url"`
	Bio         string `json:"bio"`
	PublicRepos int    `json:"public_repos"`
}

// githubOwnerResponse maps the owner field inside a repo response.
type githubOwnerResponse struct {
	ID        int    `json:"id"`
	Login     string `json:"login"`
	AvatarURL string `json:"avatar_url"`
}

// githubRepoResponse maps the GitHub API repository response.
type githubRepoResponse struct {
	ID          int                 `json:"id"`
	Name        string              `json:"name"`
	FullName    string              `json:"full_name"`
	Description string              `json:"description"`
	HTMLURL     string              `json:"html_url"`
	Language    string              `json:"language"`
	Stars       int                 `json:"stargazers_count"`
	Forks       int                 `json:"forks_count"`
	Fork        bool                `json:"fork"`
	Private     bool                `json:"private"`
	Owner       githubOwnerResponse `json:"owner"`
	CreatedAt   time.Time           `json:"created_at"`
	UpdatedAt   time.Time           `json:"updated_at"`
}

// GetUserByUsername fetches user data from the GitHub API.
func (g *GitHubClient) GetUserByUsername(username string) (*domain.User, error) {
	url := fmt.Sprintf("https://api.github.com/users/%s", username)

	var raw githubUserResponse
	if err := g.makeRequest(url, &raw); err != nil {
		return nil, err
	}

	return &domain.User{
		ID:          fmt.Sprintf("%d", raw.ID),
		Username:    raw.Login,
		Name:        raw.Name,
		Email:       raw.Email,
		Avatar:      raw.AvatarURL,
		Bio:         raw.Bio,
		ProfileURL:  raw.HTMLURL,
		PublicRepos: raw.PublicRepos,
		Service:     "github",
	}, nil
}

// GetUserRepositories fetches user repositories from the GitHub API.
func (g *GitHubClient) GetUserRepositories(username string) ([]domain.Repository, error) {
	url := fmt.Sprintf("https://api.github.com/users/%s/repos?per_page=100&sort=updated", username)

	var raw []githubRepoResponse
	if err := g.makeRequest(url, &raw); err != nil {
		return nil, err
	}

	repos := make([]domain.Repository, len(raw))
	for i, r := range raw {
		repos[i] = domain.Repository{
			ID:          r.ID,
			Name:        r.Name,
			FullName:    r.FullName,
			Description: r.Description,
			HTMLURL:     r.HTMLURL,
			Language:    r.Language,
			Stars:       r.Stars,
			Forks:       r.Forks,
			Fork:        r.Fork,
			Private:     r.Private,
			Owner: domain.User{
				ID:       fmt.Sprintf("%d", r.Owner.ID),
				Username: r.Owner.Login,
				Avatar:   r.Owner.AvatarURL,
				Service:  "github",
			},
			CreatedAt: r.CreatedAt,
			UpdatedAt: r.UpdatedAt,
		}
	}

	return repos, nil
}

// githubReadmeResponse maps the GitHub API readme response.
type githubReadmeResponse struct {
	Content  string `json:"content"`
	Encoding string `json:"encoding"`
}

var (
	reMDHeading = regexp.MustCompile(`(?m)^#{1,6}\s+.*$`)
	reMDBadge   = regexp.MustCompile(`\[!\[.*?\]\(.*?\)\]\(.*?\)`)
	reMDImage   = regexp.MustCompile(`!\[.*?\]\(.*?\)`)
	reMDLink    = regexp.MustCompile(`\[([^\]]+)\]\([^)]+\)`)
	reMDCode    = regexp.MustCompile("(?s)```.*?```")
	reMDInline  = regexp.MustCompile("`[^`]+`")
	reHTMLTag   = regexp.MustCompile(`<[^>]+>`)
	reMultiNL   = regexp.MustCompile(`\n{2,}`)
)

// GetRepoReadme fetches the README of a repo and returns a plain-text preview.
func (g *GitHubClient) GetRepoReadme(owner, repo string) (string, error) {
	url := fmt.Sprintf("https://api.github.com/repos/%s/%s/readme", owner, repo)

	var raw githubReadmeResponse
	if err := g.makeRequest(url, &raw); err != nil {
		return "", err
	}

	if raw.Encoding != "base64" {
		return "", fmt.Errorf("unsupported encoding: %s", raw.Encoding)
	}

	// Decode base64 (GitHub adds newlines in the encoded content).
	decoded, err := base64.StdEncoding.DecodeString(strings.ReplaceAll(raw.Content, "\n", ""))
	if err != nil {
		return "", err
	}

	text := string(decoded)

	// Strip markdown and HTML noise.
	text = reMDCode.ReplaceAllString(text, "")
	text = reMDBadge.ReplaceAllString(text, "")
	text = reMDImage.ReplaceAllString(text, "")
	text = reMDLink.ReplaceAllString(text, "$1")
	text = reMDHeading.ReplaceAllString(text, "")
	text = reMDInline.ReplaceAllString(text, "")
	text = reHTMLTag.ReplaceAllString(text, "")
	text = reMultiNL.ReplaceAllString(text, "\n")
	text = strings.TrimSpace(text)

	// Return the first non-empty paragraph.
	for _, para := range strings.Split(text, "\n") {
		para = strings.TrimSpace(para)
		if len(para) > 20 {
			if len(para) > 200 {
				para = para[:200] + "…"
			}
			return para, nil
		}
	}

	return "", nil
}

// makeRequest performs an authenticated HTTP GET request to the GitHub API.
func (g *GitHubClient) makeRequest(url string, v interface{}) error {
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return err
	}

	if g.token != "" {
		req.Header.Set("Authorization", "token "+g.token)
	}
	req.Header.Set("Accept", "application/vnd.github.v3+json")

	resp, err := g.client.Do(req)
	if err != nil {
		g.logger.Error("GitHub API request failed: " + err.Error())
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("GitHub API returned status %d", resp.StatusCode)
	}

	return json.NewDecoder(resp.Body).Decode(v)
}
