import json
import unittest
from unittest.mock import patch

import app
from usage_limits import MinuteBudget, chat_context


class UsageTests(unittest.TestCase):
    def test_chat_budget_and_schema(self):
        for raw in ('{}', '[{"role":"system","content":"text"}]', '[{"role":"user","content":3}]', 'invalid'):
            with self.assertRaises(ValueError):
                chat_context("hello", raw)
        history = [{"role": "assistant", "content": "a" * 4000}] * 3
        with self.assertRaises(ValueError):
            chat_context("hello", json.dumps(history))
        self.assertEqual(chat_context("hello", '[{"role":"user","content":"hello"}]'), "user: hello")

    def test_rate_budget_and_reset(self):
        budget = MinuteBudget(1, 2)
        with patch("usage_limits.time.monotonic", return_value=15):
            self.assertEqual([budget.admit(k) for k in ["a", "a", "b", "c"]], [0, 45, 0, 45])
        with patch("usage_limits.time.monotonic", return_value=60):
            self.assertEqual(budget.admit("a"), 0)

    def test_preflight_restricts_origins(self):
        client = app.app.test_client()
        for origin, allowed in [("https://match-my-role.vercel.app", True), ("https://example.invalid", False)]:
            response = client.options("/chat", headers={"Origin": origin, "Access-Control-Request-Method": "POST"})
            self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), origin if allowed else None)

    def test_public_routes_share_budget(self):
        client = app.app.test_client()
        with patch.object(app, "usage_budget", MinuteBudget(1, 2)):
            client.post("/parse-resume")
            response = client.post("/chat")
            self.assertEqual(response.status_code, 429)
            self.assertGreater(int(response.headers["Retry-After"]), 0)

    def test_first_report_needs_no_inference(self):
        with patch.object(app, "get_ai_recommendations") as model:
            response = app.app.test_client().post("/analyze", data={
                "resume_text": "Example Engineer\nSkills\nPython and SQL",
                "defer_recommendations": "1",
            })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["ai_recommendations"]["status"], "pending")
        model.assert_not_called()
