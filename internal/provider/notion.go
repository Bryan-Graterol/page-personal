package provider

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"api-aggregator/internal/domain"
	"api-aggregator/internal/shared"
)

const notionBase = "https://api.notion.com/v1"
const notionVersion = "2022-06-28"

// NotionClient implements the domain.NotionService port for the Notion API.
type NotionClient struct {
	token      string
	budgetDBID string
	client     *http.Client
	logger     *shared.Logger
}

// NewNotionClient creates a new Notion API client.
func NewNotionClient(token, budgetDBID string, logger *shared.Logger) *NotionClient {
	return &NotionClient{
		token:      token,
		budgetDBID: budgetDBID,
		client: &http.Client{
			Timeout: 15 * time.Second,
		},
		logger: logger,
	}
}

// notionQueryResponse maps the Notion database query response.
type notionQueryResponse struct {
	Results []notionPage `json:"results"`
	HasMore bool         `json:"has_more"`
}

// notionBlocksResponse maps the Notion blocks children response.
type notionBlocksResponse struct {
	Results []notionBlock `json:"results"`
}

// notionBlock maps a single Notion block.
type notionBlock struct {
	ID            string         `json:"id"`
	Type          string         `json:"type"`
	ChildDatabase *notionChildDB `json:"child_database,omitempty"`
}

type notionChildDB struct {
	Title string `json:"title"`
}

// notionPage maps a single Notion page result.
type notionPage struct {
	ID         string                    `json:"id"`
	Properties map[string]notionProperty `json:"properties"`
}

// notionProperty maps a Notion property (flexible for different types).
type notionProperty struct {
	Type     string              `json:"type"`
	Title    []notionRichText    `json:"title,omitempty"`
	RichText []notionRichText    `json:"rich_text,omitempty"`
	Number   *float64            `json:"number,omitempty"`
	Select   *notionSelectValue  `json:"select,omitempty"`
	Checkbox bool                `json:"checkbox,omitempty"`
	Date     *notionDateValue    `json:"date,omitempty"`
	Formula  *notionFormulaValue `json:"formula,omitempty"`
	Rollup   *notionRollupValue  `json:"rollup,omitempty"`
	Status   *notionSelectValue  `json:"status,omitempty"`
}

type notionRichText struct {
	PlainText string `json:"plain_text"`
}

type notionSelectValue struct {
	Name string `json:"name"`
}

type notionDateValue struct {
	Start string `json:"start"`
}

type notionFormulaValue struct {
	Type   string   `json:"type"`
	Number *float64 `json:"number,omitempty"`
}

type notionRollupValue struct {
	Type   string   `json:"type"`
	Number *float64 `json:"number,omitempty"`
}

// GetCurrentBudget fetches the current month's budget from the Notion budget database.
func (n *NotionClient) GetCurrentBudget() (*domain.NotionBudget, error) {
	now := time.Now()
	return n.getBudgetByMonth(currentMonthName(now), now.Year())
}

// GetExpensesByMonth fetches expenses from the per-month sub-database inside the budget page.
func (n *NotionClient) GetExpensesByMonth(month string, year int) ([]domain.NotionExpense, error) {
	budget, err := n.getBudgetByMonth(month, year)
	if err != nil {
		return nil, fmt.Errorf("finding budget page: %w", err)
	}

	expensesDBID, err := n.getExpensesDBFromPage(budget.ID)
	if err != nil {
		return nil, fmt.Errorf("finding expenses database: %w", err)
	}

	return n.queryAllExpenses(expensesDBID)
}

// GetFinanceSummary returns a combined view of budget and expenses for a given month.
func (n *NotionClient) GetFinanceSummary(month string, year int) (*domain.NotionFinanceSummary, error) {
	budget, err := n.getBudgetByMonth(month, year)
	if err != nil {
		n.logger.Warn("Could not fetch budget: " + err.Error())
		budget = nil
	}

	var expenses []domain.NotionExpense
	if budget != nil {
		expensesDBID, err := n.getExpensesDBFromPage(budget.ID)
		if err != nil {
			n.logger.Warn("Could not find expenses database: " + err.Error())
		} else {
			expenses, err = n.queryAllExpenses(expensesDBID)
			if err != nil {
				return nil, fmt.Errorf("fetching expenses: %w", err)
			}
		}
	}

	// Calculate totals by category.
	totalByCategory := make(map[string]float64)
	var totalExpenses, totalIncome float64

	for _, exp := range expenses {
		if exp.IsIncome {
			totalIncome += exp.Amount
		} else {
			totalExpenses += exp.Amount
			totalByCategory[exp.Category] += exp.Amount
		}
	}

	// The Notion formula and rollup fields can return null via API when they depend on
	// relations. We calculate these values directly from the fetched data instead.
	if budget != nil {
		budget.TotalSpent = totalExpenses
		budget.NetMoney = budget.Salary + totalIncome - totalExpenses
	}

	return &domain.NotionFinanceSummary{
		Budget:          budget,
		Expenses:        expenses,
		TotalByCategory: totalByCategory,
		TotalExpenses:   totalExpenses,
		TotalIncome:     totalIncome,
	}, nil
}

// getExpensesDBFromPage finds the child expenses database inside a budget page.
func (n *NotionClient) getExpensesDBFromPage(pageID string) (string, error) {
	url := fmt.Sprintf("%s/blocks/%s/children", notionBase, pageID)

	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+n.token)
	req.Header.Set("Notion-Version", notionVersion)

	resp, err := n.client.Do(req)
	if err != nil {
		return "", fmt.Errorf("getting page blocks: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("Notion blocks API returned status %d", resp.StatusCode)
	}

	var result notionBlocksResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return "", fmt.Errorf("decoding blocks response: %w", err)
	}

	for _, block := range result.Results {
		if block.Type == "child_database" {
			return block.ID, nil
		}
	}
	return "", fmt.Errorf("no child database found in page %s", pageID)
}

// queryAllExpenses queries all entries from an expenses database.
func (n *NotionClient) queryAllExpenses(dbID string) ([]domain.NotionExpense, error) {
	pages, err := n.queryDatabase(dbID, nil)
	if err != nil {
		return nil, fmt.Errorf("querying expenses: %w", err)
	}

	expenses := make([]domain.NotionExpense, 0, len(pages))
	for _, page := range pages {
		expenses = append(expenses, n.parseExpense(page))
	}
	return expenses, nil
}

// getBudgetByMonth fetches a specific month's budget page.
func (n *NotionClient) getBudgetByMonth(month string, year int) (*domain.NotionBudget, error) {
	filter := map[string]interface{}{
		"and": []map[string]interface{}{
			{
				"property": "Mes",
				"select": map[string]interface{}{
					"equals": month,
				},
			},
			{
				"property": "Año",
				"number": map[string]interface{}{
					"equals": year,
				},
			},
		},
	}

	pages, err := n.queryDatabase(n.budgetDBID, filter)
	if err != nil {
		return nil, fmt.Errorf("querying budget: %w", err)
	}

	if len(pages) == 0 {
		return nil, fmt.Errorf("no budget found for %s %d", month, year)
	}

	return n.parseBudget(pages[0]), nil
}

// parseBudget converts a Notion page to a domain.NotionBudget.
func (n *NotionClient) parseBudget(page notionPage) *domain.NotionBudget {
	budget := &domain.NotionBudget{
		ID: page.ID,
	}

	if prop, ok := page.Properties["Mes / Año"]; ok && len(prop.Title) > 0 {
		budget.Title = prop.Title[0].PlainText
	}

	if prop, ok := page.Properties["Sueldo Mensual"]; ok && prop.Number != nil {
		budget.Salary = *prop.Number
	}

	if prop, ok := page.Properties["Mes"]; ok && prop.Select != nil {
		budget.Month = prop.Select.Name
	}

	if prop, ok := page.Properties["Año"]; ok && prop.Number != nil {
		budget.Year = int(*prop.Number)
	}

	if prop, ok := page.Properties["Total Gastado"]; ok && prop.Rollup != nil && prop.Rollup.Number != nil {
		budget.TotalSpent = *prop.Rollup.Number
	}

	if prop, ok := page.Properties["💵 Dinero Neto"]; ok && prop.Formula != nil && prop.Formula.Number != nil {
		budget.NetMoney = *prop.Formula.Number
	}

	return budget
}

// parseExpense converts a Notion page to a domain.NotionExpense.
func (n *NotionClient) parseExpense(page notionPage) domain.NotionExpense {
	expense := domain.NotionExpense{
		ID: page.ID,
	}

	if prop, ok := page.Properties["Gasto"]; ok && len(prop.Title) > 0 {
		expense.Name = prop.Title[0].PlainText
	}

	if prop, ok := page.Properties["Categoría"]; ok && prop.Select != nil {
		expense.Category = prop.Select.Name
	}

	if prop, ok := page.Properties["Detalle"]; ok && len(prop.RichText) > 0 {
		expense.Detail = prop.RichText[0].PlainText
	}

	if prop, ok := page.Properties["Importe"]; ok && prop.Number != nil {
		expense.Amount = *prop.Number
	}

	if prop, ok := page.Properties["Fecha"]; ok && prop.Date != nil {
		expense.Date = prop.Date.Start
	}

	if prop, ok := page.Properties["Estado"]; ok {
		if prop.Select != nil {
			expense.Status = prop.Select.Name
		} else if prop.Status != nil {
			expense.Status = prop.Status.Name
		}
	}

	if prop, ok := page.Properties["Recurrente"]; ok {
		expense.Recurring = prop.Checkbox
	}

	if prop, ok := page.Properties["Notas"]; ok && len(prop.RichText) > 0 {
		expense.Notes = prop.RichText[0].PlainText
	}

	// IsIncome is derived from the category name since there is no dedicated boolean field.
	expense.IsIncome = strings.Contains(expense.Category, "Ingreso")

	return expense
}

// queryDatabase queries a Notion database with an optional filter.
func (n *NotionClient) queryDatabase(databaseID string, filter map[string]interface{}) ([]notionPage, error) {
	url := fmt.Sprintf("%s/databases/%s/query", notionBase, databaseID)

	body := map[string]interface{}{}
	if filter != nil {
		body["filter"] = filter
	}

	jsonBody, err := json.Marshal(body)
	if err != nil {
		return nil, fmt.Errorf("marshaling request body: %w", err)
	}

	req, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonBody))
	if err != nil {
		return nil, err
	}

	req.Header.Set("Authorization", "Bearer "+n.token)
	req.Header.Set("Notion-Version", notionVersion)
	req.Header.Set("Content-Type", "application/json")

	resp, err := n.client.Do(req)
	if err != nil {
		n.logger.Error("Notion API request failed: " + err.Error())
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("Notion API returned status %d", resp.StatusCode)
	}

	var result notionQueryResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("decoding Notion response: %w", err)
	}

	return result.Results, nil
}

// currentMonthName returns the Spanish month name for the given time.
func currentMonthName(t time.Time) string {
	months := map[time.Month]string{
		time.January:   "Enero",
		time.February:  "Febrero",
		time.March:     "Marzo",
		time.April:     "Abril",
		time.May:       "Mayo",
		time.June:      "Junio",
		time.July:      "Julio",
		time.August:    "Agosto",
		time.September: "Septiembre",
		time.October:   "Octubre",
		time.November:  "Noviembre",
		time.December:  "Diciembre",
	}
	if name, ok := months[t.Month()]; ok {
		return name
	}
	return strings.Title(t.Month().String())
}
