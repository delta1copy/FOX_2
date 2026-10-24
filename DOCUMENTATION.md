# FOX AI — System Architecture & Delivery Documentation

## 1. Executive Summary & Capabilities
FOX AI is a personal artificial intelligence system and 3D companion agent. It merges autonomous developer assistance, deep web research, career & job application automation, and real-time WebGL2/GPGPU 3D fur physics simulation.

### Key Highlights
- **5-Second Pink Mochi-Puff Opening Screen**: A glassmorphic opening experience with an animated companion badge, real-time progress bar, rotating diagnostic statuses, and an instant "Enter Workspace (Skip)" button.
- **Agent Workspace Layout**: A modern, collapsible 8-view dashboard:
  1. **Home**: System health, active provider status, zero-quota resilience indicator, quick actions launcher, and docked Mochi-Puff companion card.
  2. **Ask FOX**: Multi-turn conversational AI with model selection (`gemini-3.8-flash`, `gemini-4-argon`, `gemini-3.1-flash-lite`, and `FOX Local Zero-Quota Engine`), Web Speech STT/TTS voice playback, file inspection (📎), and verified source citations.
  3. **Research**: Deep web search & source-grounded investigations with Google Search Grounding (`@google/genai`) and verified citations.
  4. **Resume & Jobs Hub**: End-to-end career workflow including Master Resume parsing, interactive profile editing, target job extraction (URL or text), ATS keyword matching, truthful tailored resume & cover letter generation (Markdown/HTML/Print export), and Application Tracker.
  5. **Documents**: Automated security and architecture review (SSRF, XSS, API key leaks).
  6. **Mochi-Puff Studio**: Full-screen 3D WebGL2/GPGPU fur physics simulation with presets (Sakura Mochi, Golden Fluff, Midnight Velvet, Matcha Puff), environments (Studio Cyclorama, Cloud Sky, Cozy Desk, Live AR View), lighting controls, boop interaction, and live diagnostics.
  7. **Task History**: Comprehensive audit log of agent operations with timestamps, statuses, and reload capabilities.
  8. **Settings**: AI provider health monitoring, voice synthesis speed/pitch tuning, local-mode forcing, and data reset.

---

## 2. API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/healthz` | Container health probe. Returns `200 OK`. |
| `GET` | `/api/system/status` | Operational status of all FOX AI capabilities. |
| `GET` | `/api/ai/health` | Provider connectivity status (Gemini, DeepSeek, OpenRouter, Local). |
| `POST` | `/api/ai/chat` | Multi-turn conversational endpoint with tool routing and local fallback. |
| `POST` | `/api/ai/research` | Google Search grounded research with verified citations. |
| `POST` | `/api/resume/parse` | Parses raw resume text into structured contact, skills, and experience. |
| `POST` | `/api/jobs/analyze` | Extracts company, title, requirements, and ATS keywords from job URL or text. |
| `POST` | `/api/resume/tailor` | Generates ATS match score, keyword gap analysis, tailored resume & cover letter. |
| `POST` | `/api/ai/transcribe` | Audio transcription via Gemini API or Web Speech fallback. |

---

## 3. Truthfulness & Zero-Cost Policy
- **No Fabricated Data**: Tailored resumes only highlight and rephrase truthful experience present in the master resume. No artificial employers, fake degrees, or imaginary certifications are ever introduced.
- **SSRF Protection**: Job URL fetching strictly validates hostnames, blocking localhost, loopback (`127.0.0.1`), private RFC 1918 CIDRs (`10.*`, `172.16-31.*`, `192.168.*`), and cloud metadata link-local addresses (`169.254.*`).
- **Zero-Quota Offline Resilience**: When cloud quotas are exhausted or API keys are omitted, the built-in local engine (`src/localAiEngine.ts`) seamlessly provides deterministic analysis, 3D simulation commands, and resume tailoring without service interruption.
