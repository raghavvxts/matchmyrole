# MatchMyRole project handoff

Last reviewed 14 December 2026, Asia/Kolkata. Prepared for an agent resuming without the original chat. Latest verified application change is fe995a7, the native dropdown pill styling fix. Render last verified live revision is 6793626. Inspect the current checkout and deployment before changing anything. Timing samples below describe individual runs.

## Owner, product and accounts

Owner is Raghav Vats. Product is **MatchMyRole**. The GitHub repository is **matchmyrole**, renamed from **resumex**. The original local checkout folder may still be named resumex. Earlier names include Resumaxer. EraseAI belongs to another project; that branding request was withdrawn.

| Platform | Account and identifiers | Verification |
| --- | --- | --- |
| GitHub | raghavvxts, https://github.com/raghavvxts/matchmyrole | Verified through CLI. Primary login email unavailable through the authenticated API |
| Vercel | vatsraghav06@gmail.com, username raghavvxts, workspace raghavvxts-projects | Verified through CLI |
| Vercel team | team_ICUMuL8xA7m7uo6t1sehgFV6 | Verified hosting team ID |
| Vercel project | matchmyrole, prj_uuRT1lizgPVEzfWcNiYTjjPeyFhp, Hobby plan | Verified. Root directory frontend, Node 24.x |
| Render | vatsraghav06@gmail.com, service resumex-backend | Email confirmed by owner. Dashboard verified 14 December 2026; GitHub matchmyrole/main, backend root, On Commit auto-deployment |
| Google AI Studio / Gemini | vatsraghav06@gmail.com | Email confirmed by owner. Owner confirmed the key's Google project showed Free tier when added to Vercel |
| Cloudflare | vatsraghav06@gmail.com, account 1849498cffad585f3d4e9f9bedb68dd2 | Verified through cf auth whoami. Used for tooling/security review |
| Academic team | PE-B37-38, batch 37–48, instructor Pawan Kumar | Owner-provided. Separate from hosting team ID |

Account identifiers are included at the owner's explicit request. Credentials, keys, tokens, cookies and personal resume data stay outside Git. Original Mac authentication does not transfer to a clone. GitHub login email was not independently verified.

GitHub repository renamed to matchmyrole on 14 December 2026. Local origin now uses the new URL. Historical commit links may still use the old redirected path. Render service identifiers retain their configured names.

Production is https://match-my-role.vercel.app. Old https://resumaxer.vercel.app redirects to the new origin except /legacy-backup.html, retained to recover old browser-local drafts. matchmyrole.vercel.app belonged to another account according to the earlier Vercel check.

Render API currently uses https://resumex-backend-fm1z.onrender.com. Verify VITE_API_BASE_URL before assuming that address is still current.

## Architecture and routing

Frontend is React 18, TypeScript, Vite, Tailwind and Framer Motion. Consult package-lock.json for installed versions; older README badges can be stale. Backend is Flask with Gemini, PyPDF2, scikit-learn, ReportLab and Tectonic.

| Operation | Production path | Purpose |
| --- | --- | --- |
| General audit of pasted text/readable PDF | Browser, frontend/src/lib/pdfAudit.ts | Initial deterministic report without waiting for Render |
| Builder extraction | POST /api/parse-resume on Vercel | Gemini extracts editable structured fields |
| Skills | POST /api/skills-analysis on Vercel | Gemini returns evidence categories and gaps |
| Cover | POST /api/cover-letter on Vercel | Gemini drafts a letter from the resume and role |
| Chatbot | POST /api/chat on Vercel | Gemini answers with resume, role and bounded conversation history |
| Targeted job matching and server PDF fallback | POST /analyze on Render | Deterministic matching and server extraction |
| Writing suggestions | POST /recommendations on Render | Summary/bullet recommendations after initial report |
| Server PDF export | POST /generate-pdf on Render | Simple, Jake and Deedy |
| Browser PDF | Browser print flow | Server-independent printable resume |

Vercel has four Python entrypoints in frontend/api, wrapping existing handlers through frontend/scan_backend/service.py. The vercel-build command copies backend/app.py, backend/parsing_safeguards.py and backend/usage_limits.py into frontend/scan_backend and runs Vite. Copies are generated and ignored. Edit originals under backend. An earlier symlink approach failed in production; use the current copy step.

Vercel builds enable same-origin model routes only when both VERCEL and GEMINI_API_KEY exist at build time. frontend/vite.config.ts computes the flag, environment.vercelScan consumes it, and services/api/scanRequest.ts chooses the route. Adding the key requires a new build. Without the flag, local/default requests use environment.apiUrl. PDFs above 4,000,000 bytes are converted to text for Vercel functions to stay below ingress limits.

Heavy scikit-learn imports are lazy so the Vercel functions can use the lean frontend Python dependency lock. Prompts, schemas, validation and budgets reuse backend/app.py. Each wrapper exposes only its designated operation.

## Environment and deployment

Vercel environment settings are at https://vercel.com/raghavvxts-projects/matchmyrole/settings/environment-variables.

| Variable | Location | Purpose |
| --- | --- | --- |
| GEMINI_API_KEY | Vercel Production secret and Render backend environment | Server-only secret. Never give it a VITE_ prefix |
| VITE_API_BASE_URL | Vercel Production/Preview and local frontend config | Public Render base URL for remaining Render operations |
| GEMINI_MODEL | Optional backend/function environment | Preferred model override; inspect ai_model_candidates before changing |
| AI_PROVIDER | Backend/function environment | gemini default, ollama available locally |
| FRONTEND_ORIGINS | Render | Explicit CORS allowlist |
| AI_REQUESTS_PER_MINUTE | Backend/function | Process-local caller limit, default 20 |
| AI_GLOBAL_REQUESTS_PER_MINUTE | Backend/function | Process-local global limit, default 120 |
| DEV_API_TARGET | Frontend local environment | Vite /api proxy target, default http://127.0.0.1:5000 |
| OLLAMA_MODEL, OLLAMA_BASE_URL, OLLAMA_TIMEOUT_SECONDS, OLLAMA_KEEP_ALIVE | Local backend | Defaults in backend/.env.example |

Gemini candidates currently include gemini-3.5-flash, gemini-3.5-flash-lite and gemini-2.5-flash. A model override can still fall back to other candidates. Confirm the actual responding model and Google project billing tier when evaluating free usage. The app cannot establish billing tier from an API key.

Owner requested free hosting/inference. Ask before paid plans, billing changes or changing inference providers/data recipients. Vercel AI Gateway required adding a card for this account's free credit, so it was not adopted. Cloudflare Workers AI was considered; owner chose Gemini.

Production follows GitHub main. Vercel root directory must be frontend with sibling backend files available during vercel-build. Python functions use frontend/.python-version, currently 3.12, and frontend/requirements.txt. frontend/vercel.json excludes /api from the SPA rewrite, includes scan_backend in function bundles and sets maxDuration to 90 seconds.

Render configuration is render.yaml, rootDir backend, free plan, Ohio region, one Gunicorn worker/four threads. Configured Python is 3.10.12; CI uses 3.12. Build runs backend/build.sh to install hashed requirements, pinned Tectonic and cached template packages. Render dashboard was verified on 14 December 2026 against these build/start settings. Service ID is srv-d9f20s61a83c73dauhp0 and workspace ID is tea-d70nora4d50c73eo0lvg. Source is raghavvxts/matchmyrole, branch main, Auto-Deploy On Commit. The backend root filter means frontend/root-only commits do not trigger a backend deployment. A backend README push at commit 6793626 triggered Auto-Deploy and reached Deploy succeeded / Live in 1m 35s on 14 December 2026. No repository reconnection was needed.

Verify the exact commit's Vercel deployment and public-domain assignment, then test the live UI. A successful push or preview does not verify production. Avoid repeated redeployments during tests of old open tabs. A temporary preview automation bypass created during validation was revoked. The historical vercel-scan-functions branch may still exist.

## Latest verified deployments and UI fix

On 14 December 2026 the Render dashboard confirmed the existing GitHub connection had followed the repository rename to raghavvxts/matchmyrole. No reconnection was required.

| Setting or evidence | Verified value |
| --- | --- |
| Repository | https://github.com/raghavvxts/matchmyrole |
| Branch / root directory | main / backend |
| Auto-Deploy | On Commit |
| Trigger verification commit | 6793626a3da0803b3bfa1c8bf03ee554f136e7a5, changing backend/README.md |
| Deployment | dep-dcfsl4p5efls73f6kucg |
| Dashboard result | Deploy succeeded / Live, trigger Auto-Deploy, duration 1m 35s |
| Dashboard time | 14 December 2026 at 4:23:07 PM, Asia/Kolkata |
| Public health endpoint | https://resumex-backend-fm1z.onrender.com/health |
| Health verification | HTTP success, status ok, revision 6793626a3da0803b3bfa1c8bf03ee554f136e7a5 |

Deployment details are at https://dashboard.render.com/web/srv-d9f20s61a83c73dauhp0/deploys/dep-dcfsl4p5efls73f6kucg. A root-documentation or frontend-only push is excluded by Render's backend root filter. Compare the changed paths before treating an older backend revision as a deployment fault.

UI commit fe995a7 changed the shared native form-dropdown rule in frontend/src/index.css. PDF template and other select.glass-input controls now use native appearance removal, a 48px minimum height, fully rounded corners, consistent horizontal padding, a CSS chevron, text ellipsis and a disabled cursor. The theme's existing text/surface colors apply. The transparent Appearance picker uses its separate style.

This fixes the compact rectangular PDF template field visible beside the Application versions pill. Option selection still uses the native select element. The operating system controls the opened options menu's appearance.

The fix was pushed to main and Vercel reported a successful production deployment. Twelve dropdown checks passed against the public site across Chromium/WebKit, light/dark, 402×874 phone portrait, 874×402 phone landscape and 1440×900 desktop. Checks covered geometry, viewport fit, choosing Deedy/Simple and keyboard focus. Phone/desktop WebKit screenshots were visually inspected. All 16 existing Playwright tests, type checking, lint and the production build also passed. Physical-device Safari behavior remains outside this verification.

## Fresh-clone startup

Use Node 24 and Python 3.12 for development/testing. Render's Python 3.10 configuration remains a compatibility consideration.

    git clone https://github.com/raghavvxts/matchmyrole.git
    cd matchmyrole
    python3.12 -m venv .venv
    .venv/bin/pip install --require-hashes -r backend/requirements.txt
    cp backend/.env.example backend/.env

Enter the server key through a secure editor. Start the backend in one terminal.

    cd backend
    ../.venv/bin/python app.py

Start frontend in another terminal.

    cd frontend
    npm ci
    cp .env.example .env.local
    npm run dev

Frontend normally runs at http://127.0.0.1:8080, backend at http://127.0.0.1:5000. Existing frontend/.env contains a public API setting; .env.local overrides it. Restart Vite after environment edits. Vite proxies /api to DEV_API_TARGET. Local development normally uses the full Flask backend.

Provision Tectonic/template packages before actual Jake/Deedy tests. backend/build.sh includes a Linux Tectonic download; inspect platform assumptions before using it on macOS, where a supported local Tectonic install can be used. A fresh build needs network access.

For local inference, run Ollama with qwen3.5:4b and AI_PROVIDER=ollama. No custom model training was implemented. The adapter disables thinking, bounds context/output and handles the MLX constrained-format fallback. Production cannot reach a laptop's loopback. Earlier synthetic results are in docs/LOCAL_MODEL_BENCHMARK.md.

## Features and essential behavior

- PDF and pasted-text resumes. PDF limit 10 MB, 50 pages, 30,000 extracted characters. Job descriptions have a 20,000-character ceiling and custom matching requires at least 20 words.
- General audit, example company/role targets and custom job descriptions. Seniority/experience are passed to model operations.
- ATS readiness score for general audits and ATS job-match score for role comparisons. General weights are summary 15, skills 20, experience 25, projects 15, education 10, measurable impact 15. Targeted score uses TF-IDF cosine similarity. Coverage is separate.
- Dashboard appears before model completion. Builder/Skills/Cover stay visibly greyed native disabled buttons until parsedResume, skillsData or a nonempty letter respectively exists. Mouse, keyboard and touch cannot activate unavailable controls; hover must preserve visible muted icons/labels.
- Skills and Cover run independently, together with extraction and recommendations. Neither waits for the other. Session guards reject stale responses after reset. Source text is kept stable when parser output normalizes newlines.
- Builder edits personal info, summary, education, experience, projects and skills. Source-comparison warnings require human review before export when omissions are flagged.
- AI edits show original/proposed wording, skip/apply actions and warnings for unsupported numbers, selected claim types and new technologies.
- Cover letters support professional, enthusiastic and concise tones with editable output and copy/download controls.
- Skills show technical, soft and domain evidence categories plus gaps and links to assistant questions.
- Chatbot now runs through Vercel/Gemini. Includes starter questions, autoscroll, input/history limits and explicit retry. Failed requests preserve the question and display errors outside model history; retry avoids duplicating the question. Prompt requests original wording, evidence and a focused follow-up when information is missing.
- Autosave is opt-in and device-local. Named versions, portable JSON backup/import, draft recovery and Clear data are available. Backup limit is 5 MB. Import validates shapes and clears/recalculates derived analysis. No account sync or server resume database was added.
- Historical storage keys resumaxer-draft-v1 and resumaxer-versions-v1 are retained for compatibility. Appearance uses matchmyrole.appearance.
- Clear data removes stored drafts/versions and cancels tracked requests.
- Simple PDF uses ReportLab with wrapping/pagination; authentic Jake and Deedy layouts use Tectonic with retained template/font licenses. Browser PDF fallback opens a print flow for Save as PDF. Mobile export controls are present.
- System/light/dark appearance, reduced-motion behavior, keyboard controls, status/error messages and responsive navigation.

## Reusable design prompt repository

The owner's reusable design kit is [raghavvxts/design-logic](https://github.com/raghavvxts/design-logic), a public repository created on 14 December 2026. Its initial commit is b53ed93.

Use [MASTER_PROMPT.md](https://github.com/raghavvxts/design-logic/blob/main/MASTER_PROMPT.md) for the design brief, [INSTALLATION.md](https://github.com/raghavvxts/design-logic/blob/main/INSTALLATION.md) for official skill/MCP installation sources, and [ui-building/SKILL.md](https://github.com/raghavvxts/design-logic/blob/main/ui-building/SKILL.md) for the portable coordinator. It supports Codex, Claude Code, Cursor and Antigravity.

Original local checkout is /Users/raghav/Downloads/design-logic-kit. On a new machine clone https://github.com/raghavvxts/design-logic.git and follow its README. Skills and MCP authentication require setup in the new IDE session.

## Approved design and working preferences

The approved Application Desk follows an Apple-inspired design with system typography, OLED black dark mode, white light mode, blue actions, a segmented Desk/Resume builder switch and overlapping resume/role preview cards. Use existing theme tokens. The owner rejected the earlier green theme and generic AI-style decoration.

Workspace navigation appears after a document/result exists. Surfaces should feel continuous with restrained glass effects. Production must use functional labels instead of old prototype copy such as Sample review or Independent design study. Validate both portrait and landscape.

For UI tasks use ui-building when available, then relevant Apple/Emil guidance. Original skill directories were /Users/raghav/.codex/skills and /Users/raghav/.agents/skills. Those paths, installed skills, MCP tools and credentials are machine-specific. Previously requested tools included Astryx, Hallmark, Impeccable, Unslop, Hairline, 21st.dev, scroll-craft and Playwright. Verify availability before claiming use. Use cf CLI for Cloudflare unless a Wrangler configuration exists.

Owner prefers concise, direct answers, the smallest complete change and proportionate checks. Continue authorized work without routine approvals. Earlier tasks sometimes prohibited commits until requested; follow current authorization. Recent cleanup/deployment commits were requested.

## Known shortcomings and next priorities

1. Render still handles recommendations, targeted analysis and server PDF exports. Its free service wakes slowly after inactivity. Vercel migration covers extraction, skills, cover and chat. Remaining operations can still have Render delays.
2. Free Gemini quotas may reject concurrent work. Each scan starts multiple model requests. Vercel functions can cold-start too; timings vary.
3. Request budgets are in-memory per process/function instance, without a shared distributed quota. Edge/shared rate limiting and provider limits need further work. Vercel wrappers check Origin when present; direct clients can omit Origin.
4. Browser request timeout and Vercel maxDuration are 90 seconds. Audit end-to-end cancellation, SDK fallbacks and body-read timing before changing limits.
5. Background Skills/Cover failures can leave controls disabled without a dedicated report retry panel. Chat has explicit retry. Per-result error/retry feedback is a future UX improvement.
6. Parsing may omit original facts, percentages, bullets or extra sections. The real user PDF produced missing-percentage warnings. Never automatically confirm a real user's parsing review. Validation and omission warnings cannot verify every fact.
7. ATS numbers are estimates of section completeness or text similarity. Employer scoring differs. Keep the explanation visible.
8. PDF.js and PyPDF2 extraction can differ with small caps, columns, unusual fonts, encryption and scanned pages. Text assembly was corrected to avoid inserting spaces inside headings. Scanned PDFs need external OCR or pasted text.
9. Deedy's two-column text extraction order can confuse automated systems. The UI recommends Simple/Jake. Long resumes or unusual characters may fail template compilation; keep fallback export.
10. Emulated viewports and WebKit are incomplete substitutes for physical iPhones, mobile browser chrome, zoom, every PDF and every network.
11. Owner reported intermittent blank Builder screens. Fresh Chromium/WebKit/native Codex browser tests did not consistently reproduce the original crash. Builder now loads with the app; WorkspacePageBoundary provides retry/backup/Desk recovery. This mitigates plausible lazy-chunk failures across deployments; original root cause was not conclusively captured.
12. Open tabs can retain older code during deployment. Reload can lose sessions when autosave is off. Preserve user work during recovery.
13. Local draft/backup storage has no cross-device sync. Clearing browser data loses local work.
14. Earlier architecture/API/deployment docs and README version badges predate this migration. Prefer current code plus this handoff for routing/runtime details.
15. Cloudflare's security-audit skill was installed and a focused review was performed. The full multi-agent workflow/external dependency advisory lookup was not executed. Provider budgets and complete advisory status remain incompletely verified. Render repository/build/start/auto-deploy settings were subsequently inspected on 14 December 2026.

## Security and privacy work

Implemented explicit CORS origins, dependency locks/hashes, request budgets, bounded chat context, PDF size/page/text limits, validated model outputs and escaped PDF templates. Chat accepts 1–4,000 message characters, up to ten prior entries and 12,000 combined message/history characters.

Vercel headers include CSP script restrictions, framing denial and content-type protection. Inspect frontend/vercel.json before changing policy and retest PDF workers/printing. Appearance is applied before paint by frontend/public/appearance.js.

Vercel model responses use private, no-store. Resume data goes to configured servers/models for processing. Upload disclosure currently mentions Gemini/local Ollama broadly; review it with routing/provider changes. Google free-tier data policies require separate consideration before making privacy promises.

## Important files

| Path | Responsibility |
| --- | --- |
| frontend/src/features/dashboard/components/ConfigDrawer.tsx | Inputs, scan orchestration, independent requests/session guards |
| frontend/src/contexts/ResumeContext.tsx | Shared state, drafts, versions, cancellation |
| frontend/src/components/layout/WorkspaceLink.tsx | Result-gated navigation |
| frontend/src/components/layout/WorkspacePageBoundary.tsx | Page error recovery |
| frontend/src/App.tsx | Routes, eagerly loaded Builder |
| frontend/src/features/dashboard/components/AnalysisResults.tsx | Report/ATS labels |
| frontend/src/features/builder/components/ResumeBuilder.tsx | Editor, source review, export |
| frontend/src/features/strategist/components/StrategistDrawer.tsx | Chat UI/retry |
| frontend/src/services/api/scanRequest.ts | Same-origin routing, large-PDF text conversion |
| frontend/src/services/api/chat.ts | Message/history budget and reply validation |
| frontend/src/lib/pdfAudit.ts | Browser extraction and general audit |
| frontend/src/lib/browserPdf.ts | Escaped printable document |
| frontend/src/lib/backup.ts and resumeVersions.ts | Backup validation/version snapshots |
| frontend/src/desk.css and index.css | Layout/theme/motion/responsive overrides |
| frontend/api and scan_backend/service.py | Four Python model functions/wrapper |
| backend/app.py | Shared handlers/prompts/schemas/analysis |
| backend/usage_limits.py | Budgets and chat context limits |
| backend/parsing_safeguards.py | Source omission warnings |
| backend/pdf_exports.py and templates | Tectonic exports, layouts/licenses |
| backend/build.sh and warm_templates.py | Compiler/template cache provisioning |
| frontend/vercel.json, render.yaml | Hosting configuration |
| .github/workflows/checks.yml | CI |

## Verification and test data

Frontend checks, from frontend directory.

    npm ci
    npm run typecheck
    npm run lint
    npm test
    npm run build
    npx playwright install chromium webkit
    npm run test:e2e

Backend checks, after installing dependencies, from backend directory.

    python -m unittest test_app test_exports test_usage_limits -v
    RUN_TEMPLATE_TESTS=1 python -m unittest test_app test_exports test_usage_limits -v

Provision Tectonic for template tests. At 7132ad0 local validation passed 41 frontend tests, 16 Playwright tests and 31 backend tests with template tests enabled. Most workflow tests simulate API responses; they do not benchmark Gemini.

Committed responsive tests cover compact phones, iPhone 16 Pro 402×874, Android, iPad, iPad Pro, MacBook, desktop and ultrawide, with rotation. Earlier ad hoc checks covered 35 viewport sizes × six page states × two engines, totaling 420 layout checks. Temporary /tmp scripts/screenshots are unavailable to a fresh clone.

Real test PDF was /Users/raghav/Desktop/resumex/resume.pdf. Earlier Downloads/resume.pdf later became absent; Downloads/resume1.pdf also existed. Personal resume.pdf is ignored by Git. Obtain the PDF from the owner on a new machine when real-file testing is requested.

Committed synthetic fixture is frontend/e2e/fixtures/general-audit.pdf. It replaced a local personal-file dependency that broke CI. Keep CI independent of Desktop/Downloads files.

For live testing, use a fresh browser, upload through UI, measure requests and actual dock transitions, then open each result view. Compare idle and repeat scans. HTTP 200 alone does not prove rendering works. Confirm the responding model for billing/provider comparisons.

## Timing evidence

Values are individual samples, measured from Run Analysis for unlock times.

| Run | Observations |
| --- | --- |
| Render idle baseline before migration | Skills 44.10 s, Cover 46.43 s, Builder 49.05 s |
| Another Render cold run | Health check 52.33 s, results around 55–61 s, browser report 0.45 s |
| Early Vercel attempt | Skills 13.78 s, Builder 15.63 s, Cover 28.12 s; later Builder navigation timed out, so this test was incomplete |
| Verified Vercel run after ATS relabeling | Report 0.19 s, Cover 2.21 s, Skills 6.50 s, Builder 10.91 s; all opened |
| WebKit after Builder recovery change | Report 1.49 s, Cover 8.00 s, Skills 21.68 s, Builder 22.40 s; all opened |
| Chat after migration | Real PDF question, HTTP 200, visible 57-word reply in 1.53 s, zero page errors |

## Recent commits and cleanup

- f0a2a80 introduced result gating, responsive checks and security improvements.
- df60aa5 parallelized Skills/Cover.
- 143d7bf and fe29b95 added browser PDF audits and stabilized source text across parser newline changes.
- b406d16 removed the full-screen 90-second message and added pasted-text browser audits.
- cdfed10 and 0dc086b added initial Vercel model functions and fixed bundle copying.
- d46f40b restored ATS labels with calculation explanations.
- daafd4a loaded Builder with the app and added page recovery.
- 7132ad0 migrated chat, improved retry/scroll/prompts and removed unused artifacts.
- ee02558 added this handoff and AGENTS.md.
- 3ebcf4b linked the reusable design-logic repository.
- 7fc25c7 updated the local remote/handoff for the GitHub rename to matchmyrole and verified Vercel deployment.
- 6793626 documented Render settings and successfully verified automatic backend deployment from a GitHub push.
- fe995a7 unified native dropdowns with the pill controls and passed deployed responsive checks.

Removed files were frontend/audit.cjs, frontend/playwright-fixture.ts, frontend/bun.lock and frontend/public/og-image.svg. Supported JS lock is package-lock.json. Research, academic evidence, prompt versions and upstream template/font licenses retain project value.

## Academic and adjacent project context

No final contribution percentages were confirmed in the retained instructions.

| Student | Name | Owner-supplied responsibility |
| --- | --- | --- |
| S24CSEU1675 | Pratham Srivastava | Backend, Gemini integration, prompt design/refinement, deployment and integration |
| S24CSEU2420 | Manas Sharma | Frontend, builder, PDF workflow and usability |
| S24CSEU1665 | Raghav Vats | Test execution/evidence, prompt comparisons/iterations, Milestone 2 report and demo reel |
| S24CSEU1668 | Vaibhav Singh | Synthetic resumes/JDs, shared-link checks and formatting |

Academic artifacts live under docs, research, prompts and test-data. Earlier final-report work depended on a Desktop DOCX template. This handoff does not establish completion of that submission; inspect artifacts and current requirements.

A separate voice-prompter/webcam-overlay recorder was requested for a 90–150 second reel. Owner requested Downloads/voice-prompter and GitHub repository voiceover. Vercel listed a separate voiceover project at takeandcue.vercel.app. Verify that separate repo before modifying it.

## Resume procedure for a new agent

1. Read this file and AGENTS.md. Inspect git status/log and the owner's current task.
2. Authenticate to required platforms. Verify identifiers and variable names without exposing credentials.
3. Use normal entrypoints and reproduce failures. Run checks relevant to the actual change.
4. Preserve result-based navigation, draft-key compatibility, recovery controls and the free-plan constraint.
5. When deployment is authorized, wait for the exact production deployment and exercise the public UI.
6. Report observations and uncertainty accurately. Update this handoff when routing, account configuration, setup or known issues change.
