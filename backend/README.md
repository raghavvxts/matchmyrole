Backend Setup

Requirements
- Python 3.10+
- Virtual environment (recommended)

Install dependencies

```bash
python -m pip install -r requirements.txt
```

Environment variables
- Copy `.env.example` to `.env`
- Required: `GEMINI_API_KEY`
- Optional: `GEMINI_MODEL`, `FRONTEND_ORIGINS`, `FLASK_DEBUG`, `FLASK_HOST`, `FLASK_PORT`

Run in development

```bash
python app.py
```

Run in production (WSGI)

```bash
gunicorn -w 1 --threads 4 --timeout 100 -b 0.0.0.0:5000 wsgi:app
```

Run backend tests

```bash
python -m unittest -v test_app.py
```

PDF export offers Jake and Deedy via Tectonic and Simple via ReportLab. Run `./build.sh` before serving to install the pinned compiler and cache TeX packages. Requests compile in temporary directories with escaped input, untrusted mode, a 45-second deadline and no package downloads. Overflow returns an explicit error; Simple wraps and paginates long content.

AI defaults to Gemini. For local inference: install Ollama, run `ollama serve`, `ollama pull qwen3.5:4b`, then set `AI_PROVIDER=ollama` (no Gemini key needed). The default endpoint is loopback. A public deployment requires its own reachable, secured inference host; a laptop is not production hosting. See `.env.example`.

## Model usage and deployment

The interactive review returns deterministic scores before the writing suggestions and editable draft finish. Non-interactive clients can still POST to `/analyze` for the complete response. Set `defer_recommendations=1` to obtain scores immediately, then POST the extracted resume text and the same target settings to `/recommendations`.

Render uses one Gunicorn worker. The process shares a per-minute budget across model routes (20 requests per peer address and 120 total by default). The peer is the socket address; behind a proxy, several users may share that budget. For multi-worker or multi-instance deployments, apply shared rate limiting at trusted ingress or in a shared store. Infrastructure and provider spending limits must be configured separately.

Edit direct dependencies in `requirements.in`. Regenerate the hashed lock with `uv pip compile requirements.in --universal --python-version 3.10 --generate-hashes -o requirements.txt` and run the backend tests before shipping. Deploy the backend before the frontend so the new recommendations endpoint is available. The Render Blueprint sets the production frontend origin; independently managed Render services need the same environment value.

## GitHub connection

Render service resumex-backend is linked to https://github.com/raghavvxts/matchmyrole on branch main. The dashboard was checked on 14 December 2026 and Auto-Deploy is set to On Commit.

The service root directory is backend. Changes outside backend do not trigger a service deployment. This explains why documentation-only commits at the repository root and frontend-only commits can leave Render's deployed revision behind main.

Service dashboard: https://dashboard.render.com/web/srv-d9f20s61a83c73dauhp0
