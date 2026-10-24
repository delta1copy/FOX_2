# FOX AI — Zero-API-Key Local Intelligence & Autonomous 3D Simulation Tools

## User Objectives & Feedback Summary
The user requested full autonomous execution to transform FOX AI into a complete, reliable personal AI assistant within a strict **₹0 budget**, preserving the existing Three.js 3D fur simulation ("Mochi-Puff"), and implementing a **Zero-API-Key local-first architecture** with graceful fallback when cloud APIs hit quotas.

---

## Technical Design & Implemented Architecture

### 1. Zero-Quota Local Intelligence Engine (`src/localAiEngine.ts`)
- **₹0 and zero external API dependencies**:
  - **3D Graphics & Simulation Knowledge**: GPGPU Verlet ping-pong particle integration, volumetric shell rendering, Marschner / Kajiya-Kay hair shading, Three.js shaders, and WebRTC AR computer vision.
  - **Software Engineering & Code Analysis**: Automated architecture reviews, line-by-line inspection, memory-leak detection for WebGL/Three.js resources, and defensive coding patterns.
  - **Cybersecurity & Safety Audit**: Heuristic domain and phishing link safety inspections, homoglyph detection, email header analysis, and triage workflows.
  - **Productivity & Focus Architecture**: Eisenhower priority matrix and 50/10 focus sprint protocols.
  - **Graceful Failover**: When `askGemini` encounters 429 quota limits, timeouts, or missing keys, `processChat` immediately falls back to `localAiEngine`, displaying the `⚡ FOX Local Engine` badge.

### 2. Live Simulation Diagnostics & Command Execution
- Bridge between `localAiEngine`, `src/avatarBridge.js`, and `src/main.js`:
  - `setPreset`: Golden Fluff, Midnight Velvet, Matcha Puff, Sakura Mochi.
  - `setEnvironment`: Studio Cyclorama, Cloud Sky, Cozy Desk, Live AR View.
  - `boop`: Interactive touch response, squash-and-stretch inertia, and happy avatar reactions.
  - `diagnose`: Real-time hardware telemetry inspection of the active simulation pipeline.
  - `toggleGpuFur`: Switching between instanced GPU hair and analytical spring-damper modes.

### 3. Browser-Native Voice Interaction (Web Speech API)
- **Speech-to-Text (STT)**:
  - Microphone button (`🎙️`) in search bar utilizing browser `SpeechRecognition` / `webkitSpeechRecognition`.
  - Real-time speech transcription into input bar with pulsing recording visualizer and permission error handling.
- **Text-to-Speech (TTS)**:
  - Header toggle (`🔊 TTS: On` / `🔇 TTS: Off`) and per-message read buttons (`🔊`).
  - Native `window.speechSynthesis` with markdown/code stripping for natural spoken dialogue.
  - Synchronized avatar speech animation (`avatarBridge.setAssistantState('speaking')`) and cancellation on stop (`⏹️ Stop`).

### 4. Local Document / Code Inspection (`📎`)
- File attachment button (`📎`) and drag-and-drop support for `.ts`, `.js`, `.py`, `.json`, `.md`, `.glsl`, `.txt`.
- Reads local files with `FileReader`, displays attachment preview chip, and submits code for comprehensive security and architecture reviews.

### 5. Persistent Local Memory
- Conversation history automatically syncs to browser `localStorage` (`fox_ai_history_v1`).
- Restores prior sessions upon refresh and completely wipes storage on user "Clear".
- One-click transcript export as clean Markdown (`.md`).

---

## Verification & Status
- [x] FOX AI never returns raw JSON error screens or dead-ends when Gemini API quota is exhausted.
- [x] Local engine answers technical, coding, cybersecurity, and simulation physics questions offline with zero API keys.
- [x] Users can command FOX AI in chat to change simulation presets, colors, or run performance diagnostics.
- [x] Browser-native voice STT microphone input and TTS speech synthesis are fully operational.
- [x] Local file attachments (code, text, shaders) can be audited and reviewed with one click.
- [x] Chat history persists across page reloads in `localStorage`.
- [x] All existing Three.js fur simulation features, Marschner shaders, and AR camera remain 100% intact.
- [x] Both `compile_applet` and `lint_applet` pass with 0 errors.
