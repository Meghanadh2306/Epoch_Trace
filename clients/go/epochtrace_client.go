package epochtrace

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type HealthResponse struct {
	Success       bool   `json:"success"`
	Status        string `json:"status"`
	Timestamp     string `json:"timestamp"`
	UptimeSeconds int    `json:"uptimeSeconds"`
	Environment   string `json:"environment"`
}

type ChatRequest struct {
	Message string `json:"message"`
}

type ChatResponse struct {
	Success bool   `json:"success"`
	Reply   string `json:"reply"`
	Model   string `json:"model"`
}

type ContactRequest struct {
	FullName        string `json:"fullName"`
	EmailAddress    string `json:"emailAddress"`
	CompanyName     string `json:"companyName,omitempty"`
	ServiceInterest string `json:"serviceInterest,omitempty"`
	Message         string `json:"message"`
}

type ContactRecord struct {
	ID          string `json:"id"`
	Date        string `json:"date"`
	StorageMode string `json:"storageMode"`
}

type ContactResponse struct {
	Success bool          `json:"success"`
	Message string        `json:"message"`
	Data    ContactRecord `json:"data"`
}

type APIError struct {
	Status  int
	Code    string
	Message string
}

func (e *APIError) Error() string {
	return fmt.Sprintf("epochtrace api error (%d %s): %s", e.Status, e.Code, e.Message)
}

type errorEnvelope struct {
	Success bool `json:"success"`
	Error   struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

type Client struct {
	baseURL    string
	httpClient *http.Client
}

func NewClient(baseURL string, httpClient *http.Client) *Client {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 15 * time.Second}
	}
	return &Client{
		baseURL:    strings.TrimRight(baseURL, "/"),
		httpClient: httpClient,
	}
}

func (c *Client) doJSON(ctx context.Context, method, path string, payload any, out any) error {
	var bodyReader io.Reader
	if payload != nil {
		raw, err := json.Marshal(payload)
		if err != nil {
			return err
		}
		bodyReader = bytes.NewReader(raw)
	}

	req, err := http.NewRequestWithContext(ctx, method, c.baseURL+path, bodyReader)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return err
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		var env errorEnvelope
		if jsonErr := json.Unmarshal(respBytes, &env); jsonErr == nil && env.Error.Message != "" {
			return &APIError{Status: resp.StatusCode, Code: env.Error.Code, Message: env.Error.Message}
		}
		return &APIError{
			Status:  resp.StatusCode,
			Code:    fmt.Sprintf("HTTP_%d", resp.StatusCode),
			Message: http.StatusText(resp.StatusCode),
		}
	}

	if out != nil {
		return json.Unmarshal(respBytes, out)
	}
	return nil
}

func (c *Client) GetHealth(ctx context.Context) (*HealthResponse, error) {
	var res HealthResponse
	if err := c.doJSON(ctx, http.MethodGet, "/api/health", nil, &res); err != nil {
		return nil, err
	}
	return &res, nil
}

func (c *Client) SendChat(ctx context.Context, message string) (*ChatResponse, error) {
	var res ChatResponse
	if err := c.doJSON(ctx, http.MethodPost, "/api/chat", ChatRequest{Message: message}, &res); err != nil {
		return nil, err
	}
	return &res, nil
}

func (c *Client) SubmitContact(ctx context.Context, payload ContactRequest) (*ContactResponse, error) {
	var res ContactResponse
	if err := c.doJSON(ctx, http.MethodPost, "/api/contact", payload, &res); err != nil {
		return nil, err
	}
	return &res, nil
}
