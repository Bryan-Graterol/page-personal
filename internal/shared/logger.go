package shared

import (
	"os"

	"github.com/sirupsen/logrus"
)

// Logger wraps logrus logger.
type Logger struct {
	*logrus.Logger
}

// NewLogger creates a new logger instance.
func NewLogger() *Logger {
	logger := logrus.New()
	logger.SetOutput(os.Stdout)
	logger.SetFormatter(&logrus.JSONFormatter{})
	logger.SetLevel(logrus.InfoLevel)

	return &Logger{logger}
}
