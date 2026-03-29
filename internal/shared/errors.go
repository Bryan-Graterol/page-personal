package shared

import "errors"

// Common errors
var (
	ErrNotFound     = errors.New("resource not found")
	ErrUnauthorized = errors.New("unauthorized access")
	ErrRateLimited  = errors.New("rate limit exceeded")
	ErrInvalidInput = errors.New("invalid input")
)

// APIError represents an API error.
type APIError struct {
	Message string
	Code    int
}

func (e APIError) Error() string {
	return e.Message
}

// NewAPIError creates a new API error.
func NewAPIError(message string, code int) *APIError {
	return &APIError{
		Message: message,
		Code:    code,
	}
}
