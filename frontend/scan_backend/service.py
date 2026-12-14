"""Expose the model operations from the shared Flask implementation."""
import sys
from pathlib import Path

from flask import Flask, jsonify, request

shared = Path(__file__).resolve().parent
if not (shared / "app.py").is_file():
    shared = shared.parents[1] / "backend"
sys.path.insert(0, str(shared))
import app as handlers


def scan_function(operation):
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = handlers.MAX_FILE_SIZE_BYTES
    path = "/api/" + operation
    view = handlers.app.view_functions[{
        "parse-resume": "parse_resume",
        "skills-analysis": "analyze_skills",
        "cover-letter": "generate_cover_letter",
        "chat": "chat",
    }[operation]]

    @app.post(path)
    def scan():
        origin = request.headers.get("Origin")
        if origin and origin != "https://" + request.host:
            return jsonify(error="Invalid request origin."), 403
        if not handlers.ai_client:
            return jsonify(error="Gemini is not configured for this deployment."), 503
        caller = request.headers.get("x-vercel-forwarded-for") or request.remote_addr
        retry = handlers.usage_budget.admit(caller)
        if retry:
            return jsonify(error="Request limit reached. Please retry shortly."), 429, {"Retry-After": str(retry)}
        return view()

    @app.after_request
    def private_response(response):
        response.headers["Cache-Control"] = "private, no-store"
        return response

    return app
