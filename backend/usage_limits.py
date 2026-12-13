"""Bound public inference work in the single-worker Render deployment."""
import json
import threading
import time
from collections import Counter


class MinuteBudget:
    def __init__(self, per_caller, total):
        self.per_caller = per_caller
        self.total = total
        self.window = -1
        self.counts = Counter()
        self.used = 0
        self.lock = threading.Lock()

    def admit(self, caller):
        with self.lock:
            now = int(time.monotonic())
            window = now // 60
            if window != self.window:
                self.counts.clear()
                self.used = 0
                self.window = window
            if self.used >= self.total or self.counts[caller] >= self.per_caller:
                return 60 - now % 60
            self.counts[caller] += 1
            self.used += 1
            return 0


def chat_context(message, raw_history):
    if not 1 <= len(message) <= 4000:
        raise ValueError("Enter a message of 1 to 4,000 characters.")
    if len(raw_history) > 64000:
        raise ValueError("Chat history is too large.")
    try:
        history = json.loads(raw_history)
    except (ValueError, RecursionError):
        raise ValueError("Chat history must be valid JSON.") from None
    if not isinstance(history, list) or len(history) > 10:
        raise ValueError("Send at most 10 previous messages.")
    size = len(message)
    lines = []
    for entry in history:
        if not isinstance(entry, dict) or entry.get("role") not in ("user", "assistant"):
            raise ValueError("Each history entry needs a user or assistant role.")
        content = entry.get("content")
        if not isinstance(content, str) or len(content) > 4000:
            raise ValueError("Each history entry needs text of at most 4,000 characters.")
        size += len(content)
        if size > 12000:
            raise ValueError("Message and chat history exceed 12,000 characters.")
        lines.append(f"{entry['role']}: {content}")
    return "\n".join(lines)
