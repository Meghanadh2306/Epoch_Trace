import io
import json
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from epochtrace_client import EpochTraceAPIError, EpochTraceClient


class _DummyResponse:
    def __init__(self, payload: dict) -> None:
        self._bytes = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._bytes

    def __enter__(self) -> "_DummyResponse":
        return self

    def __exit__(self, *args) -> None:
        return None


class TestEpochTraceClient(unittest.TestCase):
    def test_get_health(self) -> None:
        client = EpochTraceClient("http://localhost:3001")
        with patch(
            "epochtrace_client.urlopen",
            return_value=_DummyResponse(
                {
                    "success": True,
                    "status": "healthy",
                    "timestamp": "2026-12-16T00:00:00Z",
                    "uptimeSeconds": 12,
                    "environment": "test",
                }
            ),
        ):
            res = client.get_health()
            self.assertTrue(res.success)
            self.assertEqual(res.status, "healthy")
            self.assertEqual(res.uptime_seconds, 12)

    def test_error_envelope_parsing(self) -> None:
        client = EpochTraceClient("http://localhost:3001")
        err_body = io.BytesIO(
            json.dumps({"success": False, "error": {"code": "RATE_LIMITED", "message": "Too many requests"}}).encode(
                "utf-8"
            )
        )
        http_err = HTTPError("http://localhost:3001/api/chat", 429, "Too Many Requests", {}, err_body)

        with patch("epochtrace_client.urlopen", side_effect=http_err):
            with self.assertRaises(EpochTraceAPIError) as ctx:
                client.send_chat("Hello")
            self.assertEqual(ctx.exception.status, 429)
            self.assertEqual(ctx.exception.code, "RATE_LIMITED")


if __name__ == "__main__":
    unittest.main()
