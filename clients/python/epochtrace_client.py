"""Typed stdlib Python client for the EpochTrace API."""

from __future__ import annotations

from dataclasses import dataclass
import json
from typing import Any, Optional
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


@dataclass(frozen=True)
class HealthResponse:
    success: bool
    status: str
    timestamp: str
    uptime_seconds: int
    environment: str


@dataclass(frozen=True)
class ChatResponse:
    success: bool
    reply: str
    model: str


@dataclass(frozen=True)
class ContactRecord:
    id: str
    date: str
    storage_mode: str


@dataclass(frozen=True)
class ContactResponse:
    success: bool
    message: str
    data: ContactRecord


class EpochTraceAPIError(Exception):
    """Raised when the EpochTrace API returns a non-2xx response or fails."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"[{status}] {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class EpochTraceClient:
    def __init__(self, base_url: str = "http://localhost:3001", timeout: float = 15.0) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _request(self, method: str, path: str, payload: Optional[dict[str, Any]] = None) -> dict[str, Any]:
        url = f"{self.base_url}{path}"
        data = json.dumps(payload).encode("utf-8") if payload is not None else None
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        req = Request(url, data=data, headers=headers, method=method)

        try:
            with urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except HTTPError as exc:
            raw_err = exc.read().decode("utf-8", errors="replace")
            try:
                parsed = json.loads(raw_err)
                err_obj = parsed.get("error", {})
                code = err_obj.get("code", f"HTTP_{exc.code}")
                msg = err_obj.get("message", exc.reason)
            except json.JSONDecodeError:
                code = f"HTTP_{exc.code}"
                msg = raw_err or str(exc.reason)
            raise EpochTraceAPIError(exc.code, code, msg) from exc
        except URLError as exc:
            raise EpochTraceAPIError(0, "NETWORK_ERROR", str(exc.reason)) from exc

    def get_health(self) -> HealthResponse:
        body = self._request("GET", "/api/health")
        return HealthResponse(
            success=bool(body["success"]),
            status=str(body["status"]),
            timestamp=str(body["timestamp"]),
            uptime_seconds=int(body["uptimeSeconds"]),
            environment=str(body["environment"]),
        )

    def send_chat(self, message: str) -> ChatResponse:
        body = self._request("POST", "/api/chat", {"message": message})
        return ChatResponse(
            success=bool(body["success"]),
            reply=str(body["reply"]),
            model=str(body["model"]),
        )

    def submit_contact(
        self,
        full_name: str,
        email_address: str,
        message: str,
        company_name: str = "",
        service_interest: str = "",
    ) -> ContactResponse:
        payload: dict[str, Any] = {
            "fullName": full_name,
            "emailAddress": email_address,
            "message": message,
        }
        if company_name:
            payload["companyName"] = company_name
        if service_interest:
            payload["serviceInterest"] = service_interest

        body = self._request("POST", "/api/contact", payload)
        data = body["data"]
        return ContactResponse(
            success=bool(body["success"]),
            message=str(body["message"]),
            data=ContactRecord(
                id=str(data["id"]),
                date=str(data["date"]),
                storage_mode=str(data["storageMode"]),
            ),
        )
