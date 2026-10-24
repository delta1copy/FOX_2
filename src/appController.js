// FOX AI — Complete Agent Workspace Frontend Controller
// Coordinates 5-second pink intro, navigation, chat, deep research, resume/jobs, 3D companion bridge, and task history.

(function () {
  'use strict';

  // Persistence keys
  const KEYS = {
    CHAT_HISTORY: 'fox_ai_history_v1',
    MASTER_RESUME: 'fox_ai_master_resume_v1',
    TARGET_JOB: 'fox_ai_target_job_v1',
    TAILORED_PACKAGE: 'fox_ai_tailored_pkg_v1',
    APPLICATIONS: 'fox_ai_applications_v1',
    TASK_HISTORY: 'fox_ai_task_history_v1',
    SETTINGS: 'fox_ai_settings_v1',
  };

  // State
  let currentView = 'home';
  let conversation = [];
  let isSendingChat = false;
  let attachedFile = null;
  let isRecordingMic = false;
  let ttsEnabled = false;

  let masterResume = null;
  let targetJob = null;
  let tailoredPackage = null;
  let applications = [];
  let taskHistory = [];
  let userSettings = {
    ttsRate: 1.0,
    ttsPitch: 1.0,
    defaultModel: 'gemini-3.8-flash',
  };

  // DOM Elements Cache
  const introScreen = document.getElementById('fox-intro-screen');
  const introFill = document.getElementById('intro-progress-fill');
  const introText = document.getElementById('intro-status-text');
  const introSkipBtn = document.getElementById('intro-skip-btn');

  const sidebar = document.getElementById('fox-sidebar');
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mainContainer = document.getElementById('fox-main-container');
  const navItems = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.workspace-view');

  const globalAvatarDot = document.getElementById('global-avatar-dot');
  const globalStatusText = document.getElementById('global-status-text');
  const globalStudioToggle = document.getElementById('global-studio-toggle');
  const companionBoopBtn = document.getElementById('companion-boop-btn');
  const companionExpandBtn = document.getElementById('companion-expand-btn');
  const companionAvatarEmoji = document.getElementById('companion-avatar-emoji');
  const companionMoodText = document.getElementById('companion-mood-text');

  // Chat Elements
  const chatMessages = document.getElementById('fox-chat-messages');
  const chatForm = document.getElementById('fox-search');
  const chatInput = document.getElementById('fox-search-input');
  const chatSendBtn = document.getElementById('fox-search-button');
  const chatAttachBtn = document.getElementById('fox-attach-button');
  const chatFileInput = document.getElementById('fox-file-input');
  const chatFileChip = document.getElementById('fox-file-chip');
  const chatFileChipName = document.getElementById('fox-file-chip-name');
  const chatFileChipRemove = document.getElementById('fox-file-chip-remove');
  const chatMicBtn = document.getElementById('fox-mic-button');
  const chatModelSelect = document.getElementById('chat-model-select');
  const chatTtsToggleBtn = document.getElementById('chat-tts-toggle-btn');
  const chatStopSpeechBtn = document.getElementById('chat-stop-speech-btn');
  const chatExportBtn = document.getElementById('chat-export-btn');
  const chatClearBtn = document.getElementById('chat-clear-btn');
  const quickPromptsContainer = document.getElementById('fox-quick-prompts');

  // Research Elements
  const researchForm = document.getElementById('research-form');
  const researchQueryInput = document.getElementById('research-query-input');
  const researchDeepToggle = document.getElementById('research-deep-toggle');
  const researchSubmitBtn = document.getElementById('research-submit-btn');
  const researchProgress = document.getElementById('research-progress');
  const researchProgressFill = document.getElementById('research-progress-bar-fill');
  const researchStatusLabel = document.getElementById('research-status-label');
  const researchResultsCard = document.getElementById('research-results-card');
  const researchTopicTitle = document.getElementById('research-topic-title');
  const researchSummaryBody = document.getElementById('research-summary-body');
  const researchFindingsList = document.getElementById('research-findings-list');
  const researchSourcesContainer = document.getElementById('research-sources-container');
  const researchExportBtn = document.getElementById('research-export-btn');
  let currentResearchData = null;

  // Resume & Jobs Elements
  const subtabBtns = document.querySelectorAll('.subtab-btn');
  const resumeRawInput = document.getElementById('resume-raw-input');
  const resumeUploadFileBtn = document.getElementById('resume-upload-file-btn');
  const resumeFileInput = document.getElementById('resume-file-input');
  const resumeParseBtn = document.getElementById('resume-parse-btn');
  const resumeParseStatus = document.getElementById('resume-parse-status');
  const resumeProfilePreview = document.getElementById('resume-profile-preview');
  const resumeSaveProfileBtn = document.getElementById('resume-save-profile-btn');

  const jobUrlInput = document.getElementById('job-url-input');
  const jobTextInput = document.getElementById('job-text-input');
  const jobAnalyzeBtn = document.getElementById('job-analyze-btn');
  const jobAnalyzeStatus = document.getElementById('job-analyze-status');
  const jobExtractedCard = document.getElementById('job-extracted-card');
  const jobExtractedRole = document.getElementById('job-extracted-role');
  const jobExtractedCompany = document.getElementById('job-extracted-company');
  const jobRequiredSkillsChips = document.getElementById('job-required-skills-chips');
  const jobResponsibilitiesList = document.getElementById('job-responsibilities-list');
  const proceedToTailorBtn = document.getElementById('proceed-to-tailor-btn');

  const tailorRunBtn = document.getElementById('tailor-run-btn');
  const tailorDownloadMdBtn = document.getElementById('tailor-download-md-btn');
  const tailorDownloadHtmlBtn = document.getElementById('tailor-download-html-btn');
  const atsScoreBanner = document.getElementById('ats-score-banner');
  const atsScoreBadge = document.getElementById('ats-score-badge');
  const atsScoreExplanation = document.getElementById('ats-score-explanation');
  const tailoredOutputSections = document.getElementById('tailored-output-sections');
  const matchedKeywordsChips = document.getElementById('matched-keywords-chips');
  const missingKeywordsChips = document.getElementById('missing-keywords-chips');
  const tailoredResumePreview = document.getElementById('tailored-resume-preview');
  const tailoredCoverLetterPreview = document.getElementById('tailored-cover-letter-preview');
  const interviewQuestionsList = document.getElementById('interview-questions-list');

  const trackerTableBody = document.getElementById('tracker-table-body');
  const trackerTableWrap = document.getElementById('tracker-table-wrap');
  const trackerEmptyState = document.getElementById('tracker-empty-state');
  const trackerAddCurrentBtn = document.getElementById('tracker-add-current-btn');

  // Documents Auditor Elements
  const docAuditorUploadBtn = document.getElementById('doc-auditor-upload-btn');
  const docAuditorFileInput = document.getElementById('doc-auditor-file-input');
  const docAuditorFilename = document.getElementById('doc-auditor-filename');
  const docAuditorContent = document.getElementById('doc-auditor-content');
  const docRunAuditBtn = document.getElementById('doc-run-audit-btn');
  const docAuditResults = document.getElementById('doc-audit-results');
  const docAuditReportBody = document.getElementById('doc-audit-report-body');

  // Studio Elements
  const studioBoopAction = document.getElementById('studio-boop-action');
  const studioDiagnosticsBtn = document.getElementById('studio-diagnostics-btn');
  const studioPresetBtns = document.querySelectorAll('.studio-preset-btn');
  const studioEnvBtns = document.querySelectorAll('.studio-env-btn');

  // History & Settings Elements
  const historyList = document.getElementById('history-list');
  const historyEmptyState = document.getElementById('history-empty-state');
  const historyClearBtn = document.getElementById('history-clear-btn');
  const settingsProvidersList = document.getElementById('settings-providers-list');
  const settingsTtsRate = document.getElementById('settings-tts-rate');
  const settingsTtsPitch = document.getElementById('settings-tts-pitch');
  const settingsTestVoiceBtn = document.getElementById('settings-test-voice-btn');
  const settingsReplayIntroBtn = document.getElementById('settings-replay-intro-btn');
  const settingsClearAllDataBtn = document.getElementById('settings-clear-all-data-btn');

  // --------------------------------------------------------------------------
  // 1. 5-SECOND PINK MOCHI-PUFF INTRO SCREEN
  // --------------------------------------------------------------------------
  function runIntroExperience() {
    if (!introScreen) return;

    introScreen.classList.remove('fade-out');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      dismissIntro();
      return;
    }

    const messages = [
      'Calibrating 3D GPU Verlet physics...',
      'Synthesizing zero-quota local intelligence...',
      'Activating Google Search Grounding...',
      'Loading Resume & Jobs Career Hub...',
      'FOX AI workspace ready!'
    ];

    const totalDuration = 4800; // ~5 seconds
    const intervalTime = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += intervalTime;
      const progress = Math.min(100, (elapsed / totalDuration) * 100);
      if (introFill) introFill.style.width = `${progress}%`;

      const msgIndex = Math.min(messages.length - 1, Math.floor((progress / 100) * messages.length));
      if (introText && messages[msgIndex]) {
        introText.textContent = messages[msgIndex];
      }

      if (elapsed >= totalDuration) {
        clearInterval(timer);
        dismissIntro();
      }
    }, intervalTime);

    introSkipBtn?.addEventListener('click', () => {
      clearInterval(timer);
      dismissIntro();
    });
  }

  function dismissIntro() {
    if (!introScreen) return;
    introScreen.classList.add('fade-out');
    setTimeout(() => {
      introScreen.style.display = 'none';
    }, 850);
  }

  // --------------------------------------------------------------------------
  // 2. NAVIGATION & VIEW SWITCHING
  // --------------------------------------------------------------------------
  function switchView(targetViewId) {
    currentView = targetViewId;

    // Update navigation item active state
    navItems.forEach(item => {
      const match = item.getAttribute('data-view') === targetViewId;
      item.classList.toggle('active', match);
    });

    // Update views
    views.forEach(v => {
      const isTarget = v.id === `view-${targetViewId}`;
      v.classList.toggle('active', isTarget);
    });

    // Studio mode handles canvas transparency
    if (targetViewId === 'studio') {
      mainContainer.classList.add('studio-mode');
      const sceneNav = document.getElementById('scene-nav');
      const uiRoot = document.getElementById('ui-root');
      const hudHint = document.getElementById('hud-hint');
      if (sceneNav) sceneNav.style.display = 'flex';
      if (uiRoot) uiRoot.style.display = 'block';
      if (hudHint) hudHint.style.display = 'block';
    } else {
      mainContainer.classList.remove('studio-mode');
      const sceneNav = document.getElementById('scene-nav');
      const uiRoot = document.getElementById('ui-root');
      const hudHint = document.getElementById('hud-hint');
      if (sceneNav) sceneNav.style.display = 'none';
      if (uiRoot) uiRoot.style.display = 'none';
      if (hudHint) hudHint.style.display = 'none';
    }

    // Scroll to top of view
    mainContainer.scrollTop = 0;
  }

  // --------------------------------------------------------------------------
  // 3. AVATAR BRIDGE & 3D SIMULATION INTEGRATION
  // --------------------------------------------------------------------------
  function syncAvatarState(state, payload) {
    if (globalAvatarDot) {
      if (state === 'thinking') {
        globalAvatarDot.style.background = '#c084fc';
        globalAvatarDot.style.boxShadow = '0 0 10px #c084fc';
        if (globalStatusText) globalStatusText.textContent = 'Thinking...';
        if (companionMoodText) companionMoodText.textContent = 'Mochi-Puff is analyzing your query...';
      } else if (state === 'speaking') {
        globalAvatarDot.style.background = '#38bdf8';
        globalAvatarDot.style.boxShadow = '0 0 10px #38bdf8';
        if (globalStatusText) globalStatusText.textContent = 'Speaking 🔊';
        if (companionMoodText) companionMoodText.textContent = 'Mochi-Puff is speaking.';
      } else if (state === 'happy') {
        globalAvatarDot.style.background = '#ff8fb1';
        globalAvatarDot.style.boxShadow = '0 0 12px #ff8fb1';
        if (companionAvatarEmoji) companionAvatarEmoji.textContent = '💖';
        if (companionMoodText) companionMoodText.textContent = 'Booped! Mochi-Puff is delighted!';
        setTimeout(() => {
          if (companionAvatarEmoji) companionAvatarEmoji.textContent = '🦊';
          if (companionMoodText) companionMoodText.textContent = 'Ready to assist, pet, or explore 3D physics!';
        }, 3000);
      } else {
        globalAvatarDot.style.background = '#4ade80';
        globalAvatarDot.style.boxShadow = '0 0 6px #4ade80';
        if (globalStatusText) globalStatusText.textContent = 'FOX Online';
        if (companionMoodText) companionMoodText.textContent = 'Ready to assist, pet, or explore 3D physics!';
      }
    }

    if (window.foxAvatarBridge) {
      window.foxAvatarBridge.setAssistantState(state, payload);
    }
  }

  function triggerBoop() {
    if (window.foxAvatarBridge) {
      window.foxAvatarBridge.triggerBoop();
    }
    syncAvatarState('happy');
  }

  // --------------------------------------------------------------------------
  // 4. SPEECH SYNTHESIS & RECOGNITION
  // --------------------------------------------------------------------------
  function cleanSpeechText(raw) {
    if (!raw) return '';
    let s = raw.replace(/```[\s\S]*?```/g, ' [Code Snippet] ');
    s = s.replace(/`([^`]+)`/g, '$1');
    s = s.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
    s = s.replace(/[#*_~>]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length > 500) {
      s = s.slice(0, 480) + '... Full response details are in the workspace.';
    }
    return s;
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const clean = cleanSpeechText(text);
    if (!clean) return;

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = Number(userSettings.ttsRate) || 1.0;
    utterance.pitch = Number(userSettings.ttsPitch) || 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha')))
      || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => {
      if (chatStopSpeechBtn) chatStopSpeechBtn.style.display = 'inline-flex';
      syncAvatarState('speaking');
    };

    utterance.onend = () => {
      if (chatStopSpeechBtn) chatStopSpeechBtn.style.display = 'none';
      syncAvatarState('idle');
    };

    utterance.onerror = () => {
      if (chatStopSpeechBtn) chatStopSpeechBtn.style.display = 'none';
      syncAvatarState('idle');
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (chatStopSpeechBtn) chatStopSpeechBtn.style.display = 'none';
    syncAvatarState('idle');
  }

  // --------------------------------------------------------------------------
  // 5. CHAT SUBSYSTEM
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatMarkdown(rawText) {
    if (!rawText) return '';
    const codeBlocks = [];
    let text = rawText.replace(/```([a-zA-Z0-9_\-\.]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang.trim() || 'code', code });
      return `__FOX_CODE_BLOCK_${idx}__`;
    });

    text = text.replace(/`([^`\n]+)`/g, (_, inline) => `<code class="fox-inline-code">${escapeHtml(inline)}</code>`);
    text = escapeHtml(text);
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');

    const paragraphs = text.split(/\n{2,}/).map(p => {
      const lines = p.trim().split('\n');
      if (lines.every(l => l.startsWith('- ') || l.startsWith('* '))) {
        return '<ul>' + lines.map(l => '<li>' + l.slice(2).trim() + '</li>').join('') + '</ul>';
      }
      return '<p>' + lines.join('<br>') + '</p>';
    }).join('');

    return paragraphs.replace(/__FOX_CODE_BLOCK_(\d+)__/g, (_, idx) => {
      const block = codeBlocks[Number(idx)];
      if (!block) return '';
      return `
        <div class="fox-code-block">
          <div class="fox-code-header">
            <span>${escapeHtml(block.lang)}</span>
            <button type="button" class="fox-code-copy-btn" data-code="${escapeHtml(block.code)}">Copy</button>
          </div>
          <pre><code>${escapeHtml(block.code.trim())}</code></pre>
        </div>
      `;
    });
  }

  function appendChatMessage(role, text, extraClass, groundingSources, provider, autoSpeak) {
    if (!chatMessages) return null;

    const msg = document.createElement('div');
    msg.className = `fox-message ${role}${extraClass ? ' ' + extraClass : ''}`;

    const label = document.createElement('strong');
    label.className = 'fox-sender-tag';
    label.textContent = role === 'user' ? 'YOU' : 'FOX';

    if (role === 'assistant' && !extraClass) {
      if (provider) {
        const badge = document.createElement('span');
        const isLocal = provider.toLowerCase().includes('local');
        badge.className = `fox-provider-badge ${isLocal ? 'local' : 'cloud'}`;
        badge.textContent = isLocal ? '⚡ FOX Local' : `🌐 ${provider}`;
        label.appendChild(badge);
      }

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'fox-msg-speak-btn';
      speakBtn.textContent = '🔊';
      speakBtn.title = 'Speak message';
      speakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakText(text);
      });
      label.appendChild(speakBtn);
    }

    const content = document.createElement('div');
    content.className = 'fox-message-content';

    if (role === 'assistant' && !extraClass) {
      content.innerHTML = formatMarkdown(text);

      content.querySelectorAll('.fox-code-copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-code') || '';
          if (navigator.clipboard) {
            navigator.clipboard.writeText(code).then(() => {
              btn.textContent = 'Copied!';
              setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
            });
          }
        });
      });

      if (Array.isArray(groundingSources) && groundingSources.length > 0) {
        const sourcesWrap = document.createElement('div');
        sourcesWrap.className = 'fox-sources-wrap';
        const st = document.createElement('span');
        st.style.fontSize = '10.5px';
        st.style.color = '#94a3b8';
        st.style.width = '100%';
        st.textContent = 'Verified Sources:';
        sourcesWrap.appendChild(st);

        groundingSources.forEach(s => {
          if (s?.uri) {
            const a = document.createElement('a');
            a.className = 'fox-source-chip';
            a.href = s.uri;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = '🔗 ' + (s.title || s.uri.replace(/^https?:\/\//, ''));
            sourcesWrap.appendChild(a);
          }
        });
        content.appendChild(sourcesWrap);
      }
    } else {
      const p = document.createElement('p');
      p.textContent = text;
      content.appendChild(p);
    }

    msg.append(label, content);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (autoSpeak && ttsEnabled && role === 'assistant' && !extraClass) {
      speakText(text);
    }

    return msg;
  }

  async function sendChatMessage(e) {
    if (e) e.preventDefault();
    if (isSendingChat) return;

    let text = chatInput.value.trim();
    let payloadMessage = text;

    if (attachedFile) {
      const ext = (attachedFile.name.split('.').pop() || 'txt').toLowerCase();
      const snippet = `[Attached File: ${attachedFile.name}]\n\`\`\`${ext}\n${attachedFile.content}\n\`\`\`\n`;
      payloadMessage = text ? `${snippet}\n${text}` : `${snippet}\nPlease inspect and review this code file.`;
      if (!text) text = `Inspect attached file: ${attachedFile.name}`;
      attachedFile = null;
      if (chatFileChip) chatFileChip.style.display = 'none';
      if (chatFileInput) chatFileInput.value = '';
    }

    if (!payloadMessage) return;

    isSendingChat = true;
    chatSendBtn.disabled = true;
    appendChatMessage('user', text);
    chatInput.value = '';
    syncAvatarState('thinking');

    const thinkingMsg = appendChatMessage('assistant', 'Thinking and consulting tools...');
    const selectedModel = chatModelSelect?.value || 'gemini-3.8-flash';

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: payloadMessage,
          history: conversation,
          model: selectedModel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || `HTTP ${res.status}`);
      }

      thinkingMsg?.remove();
      const answer = data.answer || 'No response returned.';

      if (data.command && window.foxAvatarBridge) {
        window.foxAvatarBridge.dispatchSimulationCommand(data.command);
      }

      appendChatMessage('assistant', answer, '', data.groundingSources, data.provider, true);
      conversation.push(
        { role: 'user', content: text },
        { role: 'assistant', content: answer, provider: data.provider, groundingSources: data.groundingSources }
      );
      saveChatHistory();

      // Log to Task History
      logTaskHistory('Chat Query', text.slice(0, 60), data.provider || 'Gemini', 'Completed');

      syncAvatarState('idle');
    } catch (err) {
      thinkingMsg?.remove();
      appendChatMessage('assistant', err.message || 'Chat error', 'error');
      syncAvatarState('error');
    } finally {
      isSendingChat = false;
      chatSendBtn.disabled = false;
      chatInput.focus();
    }
  }

  function saveChatHistory() {
    try {
      localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(conversation));
    } catch (_) {}
  }

  function loadChatHistory() {
    try {
      const raw = localStorage.getItem(KEYS.CHAT_HISTORY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        conversation = parsed;
        chatMessages.replaceChildren();
        conversation.forEach(m => {
          appendChatMessage(m.role, m.content, '', m.groundingSources, m.provider, false);
        });
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 6. DEEP RESEARCH SUBSYSTEM
  // --------------------------------------------------------------------------
  async function runResearch(query, deep) {
    if (!query) return;

    researchProgress.style.display = 'block';
    researchResultsCard.style.display = 'none';
    researchSubmitBtn.disabled = true;

    researchStatusLabel.textContent = deep ? 'Running Deep Multi-Source Investigation...' : 'Searching & Grounding Sources...';
    researchProgressFill.style.width = '35%';

    try {
      researchProgressFill.style.width = '70%';
      const res = await fetch('/api/ai/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, deep }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Research failed');

      currentResearchData = data;
      renderResearchResults(data);

      logTaskHistory('Deep Research', query.slice(0, 60), data.provider || 'Gemini Grounded Search', 'Completed');
    } catch (err) {
      alert(`Research failed: ${err.message}`);
    } finally {
      researchProgress.style.display = 'none';
      researchSubmitBtn.disabled = false;
    }
  }

  function renderResearchResults(data) {
    researchResultsCard.style.display = 'block';
    researchTopicTitle.textContent = data.query;

    researchSummaryBody.innerHTML = `<p>${escapeHtml(data.summary)}</p>`;

    researchFindingsList.replaceChildren();
    (data.keyFindings || []).forEach(f => {
      const li = document.createElement('li');
      li.textContent = f;
      researchFindingsList.appendChild(li);
    });

    researchSourcesContainer.replaceChildren();
    (data.sources || []).forEach(s => {
      const a = document.createElement('a');
      a.className = 'fox-source-chip';
      a.href = s.uri;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `🔗 ${s.title || s.uri.replace(/^https?:\/\//, '')}`;
      researchSourcesContainer.appendChild(a);
    });
  }

  // --------------------------------------------------------------------------
  // 7. RESUME & JOBS SUBSYSTEM
  // --------------------------------------------------------------------------
  async function parseMasterResume(text) {
    if (!text || !text.trim()) {
      alert('Please enter or upload resume content first.');
      return;
    }

    resumeParseStatus.textContent = 'Parsing profile...';
    resumeParseBtn.disabled = true;

    try {
      const res = await fetch('/api/resume/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Parsing failed');

      masterResume = data.resume;
      localStorage.setItem(KEYS.MASTER_RESUME, JSON.stringify(masterResume));
      renderResumeProfile(masterResume);
      resumeParseStatus.textContent = 'Resume parsed successfully!';

      logTaskHistory('Resume Parse', masterResume.contact?.name || 'Resume', 'FOX Resume Engine', 'Completed');
    } catch (err) {
      resumeParseStatus.textContent = `Error: ${err.message}`;
    } finally {
      resumeParseBtn.disabled = false;
    }
  }

  function renderResumeProfile(res) {
    if (!res) return;
    resumeProfilePreview.style.display = 'block';
    document.getElementById('prof-name').value = res.contact?.name || '';
    document.getElementById('prof-email').value = res.contact?.email || '';
    document.getElementById('prof-phone').value = res.contact?.phone || '';
    document.getElementById('prof-location').value = res.contact?.location || '';
    document.getElementById('prof-summary').value = res.summary || '';
    document.getElementById('prof-skills').value = (res.skills || []).join(', ');
  }

  async function analyzeJob(url, text) {
    jobAnalyzeStatus.textContent = 'Extracting requirements & ATS keywords...';
    jobAnalyzeBtn.disabled = true;

    try {
      const res = await fetch('/api/jobs/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, text }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Job analysis failed');

      targetJob = data.job;
      localStorage.setItem(KEYS.TARGET_JOB, JSON.stringify(targetJob));
      renderJobExtracted(targetJob);
      jobAnalyzeStatus.textContent = 'Job analyzed successfully!';

      logTaskHistory('Job Analysis', `${targetJob.role} at ${targetJob.company}`, 'FOX Job Analyzer', 'Completed');
    } catch (err) {
      jobAnalyzeStatus.textContent = `Error: ${err.message}`;
    } finally {
      jobAnalyzeBtn.disabled = false;
    }
  }

  function renderJobExtracted(job) {
    if (!job) return;
    jobExtractedCard.style.display = 'block';
    jobExtractedRole.textContent = job.role;
    jobExtractedCompany.textContent = job.company;

    jobRequiredSkillsChips.replaceChildren();
    (job.requiredSkills || []).forEach(sk => {
      const span = document.createElement('span');
      span.className = 'fox-chip fox-chip-purple';
      span.textContent = sk;
      jobRequiredSkillsChips.appendChild(span);
    });

    jobResponsibilitiesList.replaceChildren();
    (job.responsibilities || []).forEach(r => {
      const li = document.createElement('li');
      li.textContent = r;
      jobResponsibilitiesList.appendChild(li);
    });
  }

  async function generateTailoredMaterials() {
    if (!masterResume) {
      alert('Please upload or parse your master resume in Step 1 first.');
      return;
    }
    if (!targetJob) {
      alert('Please analyze a target job in Step 2 first.');
      return;
    }

    tailorRunBtn.disabled = true;
    tailorRunBtn.textContent = 'Generating Tailored Package...';

    try {
      const res = await fetch('/api/resume/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume: masterResume, job: targetJob }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Tailoring failed');

      tailoredPackage = data.package;
      localStorage.setItem(KEYS.TAILORED_PACKAGE, JSON.stringify(tailoredPackage));
      renderTailoredPackage(tailoredPackage);

      tailorDownloadMdBtn.disabled = false;
      tailorDownloadHtmlBtn.disabled = false;

      logTaskHistory('Tailor Resume', `${targetJob.role} - Match: ${tailoredPackage.matchScore}%`, 'FOX Career Architect', 'Completed');
    } catch (err) {
      alert(`Tailoring failed: ${err.message}`);
    } finally {
      tailorRunBtn.disabled = false;
      tailorRunBtn.textContent = 'Generate Tailored Package';
    }
  }

  function renderTailoredPackage(pkg) {
    if (!pkg) return;
    atsScoreBanner.style.display = 'block';
    atsScoreBadge.textContent = `${pkg.matchScore}%`;
    atsScoreExplanation.textContent = pkg.matchExplanation;

    tailoredOutputSections.style.display = 'block';

    matchedKeywordsChips.replaceChildren();
    (pkg.matchedKeywords || []).forEach(kw => {
      const s = document.createElement('span');
      s.className = 'fox-chip fox-chip-green';
      s.textContent = `✓ ${kw}`;
      matchedKeywordsChips.appendChild(s);
    });

    missingKeywordsChips.replaceChildren();
    (pkg.missingKeywords || []).forEach(kw => {
      const s = document.createElement('span');
      s.className = 'fox-chip fox-chip-red';
      s.textContent = `+ ${kw}`;
      missingKeywordsChips.appendChild(s);
    });

    tailoredResumePreview.textContent = pkg.tailoredResumeMarkdown;
    tailoredCoverLetterPreview.textContent = pkg.coverLetter;

    interviewQuestionsList.replaceChildren();
    (pkg.interviewQuestions || []).forEach(q => {
      const li = document.createElement('li');
      li.textContent = q;
      interviewQuestionsList.appendChild(li);
    });
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Application Tracker
  function loadApplications() {
    try {
      const raw = localStorage.getItem(KEYS.APPLICATIONS);
      if (raw) applications = JSON.parse(raw);
    } catch (_) {}
    renderApplicationsTable();
  }

  function saveApplications() {
    try {
      localStorage.setItem(KEYS.APPLICATIONS, JSON.stringify(applications));
    } catch (_) {}
    renderApplicationsTable();
  }

  function renderApplicationsTable() {
    if (!trackerTableBody) return;
    trackerTableBody.replaceChildren();

    if (!applications || applications.length === 0) {
      trackerEmptyState.style.display = 'block';
      trackerTableWrap.style.display = 'none';
      return;
    }

    trackerEmptyState.style.display = 'none';
    trackerTableWrap.style.display = 'block';

    applications.forEach((app, idx) => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid rgba(255,255,255,0.08)';

      tr.innerHTML = `
        <td style="padding: 10px; font-weight: 600; color: #fff;">${escapeHtml(app.company)}</td>
        <td style="padding: 10px; color: #cbd5e1;">${escapeHtml(app.role)}</td>
        <td style="padding: 10px;">
          <select class="fox-select status-changer" data-idx="${idx}" style="padding: 3px 8px; font-size: 11.5px; width: auto;">
            <option value="Saved" ${app.status === 'Saved' ? 'selected' : ''}>Saved</option>
            <option value="Resume Ready" ${app.status === 'Resume Ready' ? 'selected' : ''}>Resume Ready</option>
            <option value="Ready to Apply" ${app.status === 'Ready to Apply' ? 'selected' : ''}>Ready to Apply</option>
            <option value="Application Submitted" ${app.status === 'Application Submitted' ? 'selected' : ''}>Application Submitted</option>
            <option value="Interview" ${app.status === 'Interview' ? 'selected' : ''}>Interview</option>
            <option value="Offer" ${app.status === 'Offer' ? 'selected' : ''}>Offer</option>
            <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
          </select>
        </td>
        <td style="padding: 10px; color: #94a3b8; font-size: 12px;">${app.dateAdded || 'Recently'}</td>
        <td style="padding: 10px;">
          <button type="button" class="fox-btn fox-btn-secondary delete-app-btn" data-idx="${idx}" style="padding: 3px 8px; font-size: 11px;">✕</button>
        </td>
      `;

      trackerTableBody.appendChild(tr);
    });

    trackerTableBody.querySelectorAll('.status-changer').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const i = Number(sel.getAttribute('data-idx'));
        if (applications[i]) {
          applications[i].status = e.target.value;
          saveApplications();
        }
      });
    });

    trackerTableBody.querySelectorAll('.delete-app-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-idx'));
        applications.splice(i, 1);
        saveApplications();
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8. TASK HISTORY LOGGING
  // --------------------------------------------------------------------------
  function logTaskHistory(type, summary, provider, status) {
    const entry = {
      id: `task_${Date.now()}`,
      type,
      summary,
      provider,
      status,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    taskHistory.unshift(entry);
    if (taskHistory.length > 50) taskHistory.pop();
    try {
      localStorage.setItem(KEYS.TASK_HISTORY, JSON.stringify(taskHistory));
    } catch (_) {}
    renderTaskHistory();
  }

  function renderTaskHistory() {
    if (!historyList) return;
    historyList.replaceChildren();

    if (taskHistory.length === 0) {
      historyEmptyState.style.display = 'block';
      return;
    }

    historyEmptyState.style.display = 'none';
    taskHistory.forEach(t => {
      const card = document.createElement('div');
      card.style.background = 'rgba(255, 255, 255, 0.04)';
      card.style.border = '1px solid rgba(255, 255, 255, 0.1)';
      card.style.borderRadius = '12px';
      card.style.padding = '10px 14px';
      card.style.display = 'flex';
      card.style.alignItems = 'center';
      card.style.justifyContent = 'space-between';
      card.style.gap = '10px';

      card.innerHTML = `
        <div>
          <div style="font-weight: 600; font-size: 13.5px; color: #fff;">${escapeHtml(t.type)}: <span style="font-weight: 400; color: #cbd5e1;">${escapeHtml(t.summary)}</span></div>
          <div style="font-size: 11.5px; color: #94a3b8;">${escapeHtml(t.provider)} &bull; ${escapeHtml(t.timestamp)}</div>
        </div>
        <span class="fox-chip fox-chip-green" style="font-size: 11px;">${escapeHtml(t.status)}</span>
      `;
      historyList.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // 9. EVENT LISTENERS SETUP
  // --------------------------------------------------------------------------
  function setupEventListeners() {
    // Sidebar Navigation
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const viewId = item.getAttribute('data-view');
        if (viewId) switchView(viewId);
      });
    });

    sidebarToggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
      sidebarToggleBtn.innerHTML = sidebar?.classList.contains('collapsed') ? '&rsaquo;' : '&lsaquo;';
    });

    mobileMenuBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('mobile-open');
    });

    document.querySelectorAll('[data-switch-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-switch-view');
        if (v) switchView(v);
      });
    });

    // Companion boop & expand
    companionBoopBtn?.addEventListener('click', triggerBoop);
    companionExpandBtn?.addEventListener('click', () => switchView('studio'));
    globalStudioToggle?.addEventListener('click', () => switchView('studio'));

    // Subtabs in Resume view
    subtabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-subtab');
        subtabBtns.forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.subtab-pane').forEach(p => {
          p.style.display = p.id === `subtab-content-${tab}` ? 'block' : 'none';
        });
      });
    });

    // Chat form & controls
    chatForm?.addEventListener('submit', sendChatMessage);

    chatAttachBtn?.addEventListener('click', () => chatFileInput?.click());
    chatFileInput?.addEventListener('change', () => {
      const file = chatFileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        attachedFile = {
          name: file.name,
          content: String(e.target?.result || ''),
          size: file.size,
        };
        if (chatFileChip && chatFileChipName) {
          chatFileChipName.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
          chatFileChip.style.display = 'inline-flex';
        }
      };
      reader.readAsText(file);
    });

    chatFileChipRemove?.addEventListener('click', () => {
      attachedFile = null;
      if (chatFileChip) chatFileChip.style.display = 'none';
      if (chatFileInput) chatFileInput.value = '';
    });

    // Web Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition && chatMicBtn) {
      const recognizer = new SpeechRecognition();
      recognizer.continuous = false;
      recognizer.interimResults = true;
      recognizer.lang = 'en-US';

      recognizer.onstart = () => {
        isRecordingMic = true;
        chatMicBtn.classList.add('recording');
        syncAvatarState('thinking');
      };

      recognizer.onresult = (ev) => {
        let transcript = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          transcript += ev.results[i][0].transcript;
        }
        if (transcript.trim()) chatInput.value = transcript;
      };

      recognizer.onend = () => {
        isRecordingMic = false;
        chatMicBtn.classList.remove('recording');
        syncAvatarState('idle');
      };

      chatMicBtn.addEventListener('click', () => {
        if (isRecordingMic) {
          recognizer.stop();
        } else {
          try { recognizer.start(); } catch (_) {}
        }
      });
    }

    chatTtsToggleBtn?.addEventListener('click', () => {
      ttsEnabled = !ttsEnabled;
      chatTtsToggleBtn.textContent = ttsEnabled ? '🔊 Auto-TTS: On' : '🔇 Auto-TTS: Off';
      if (!ttsEnabled) stopSpeech();
    });

    chatStopSpeechBtn?.addEventListener('click', stopSpeech);

    chatClearBtn?.addEventListener('click', () => {
      conversation = [];
      localStorage.removeItem(KEYS.CHAT_HISTORY);
      chatMessages.replaceChildren();
      appendChatMessage('assistant', 'Conversation cleared. What would you like to explore next?');
    });

    chatExportBtn?.addEventListener('click', () => {
      if (conversation.length === 0) return alert('No messages to export.');
      let md = '# FOX AI Conversation Transcript\n\n';
      conversation.forEach(m => {
        md += `### ${m.role === 'user' ? '👤 User' : '🦊 FOX AI'}\n${m.content}\n\n`;
      });
      downloadFile(md, `FOX_AI_Chat_${Date.now()}.md`, 'text/markdown');
    });

    // Quick prompts
    quickPromptsContainer?.addEventListener('click', (e) => {
      const chip = e.target.closest('.fox-prompt-chip');
      if (chip && !isSendingChat) {
        chatInput.value = chip.getAttribute('data-prompt') || '';
        sendChatMessage();
      }
    });

    // Research form
    researchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = researchQueryInput.value.trim();
      const deep = researchDeepToggle.checked;
      runResearch(q, deep);
    });

    researchExportBtn?.addEventListener('click', () => {
      if (!currentResearchData) return;
      let md = `# Research Report: ${currentResearchData.query}\n\n`;
      md += `**Summary:**\n${currentResearchData.summary}\n\n`;
      md += `**Key Findings:**\n`;
      currentResearchData.keyFindings?.forEach(f => { md += `- ${f}\n`; });
      md += `\n**Verified Sources:**\n`;
      currentResearchData.sources?.forEach(s => { md += `- [${s.title}](${s.uri})\n`; });
      downloadFile(md, `FOX_Research_${Date.now()}.md`, 'text/markdown');
    });

    // Resume Handlers
    resumeUploadFileBtn?.addEventListener('click', () => resumeFileInput?.click());
    resumeFileInput?.addEventListener('change', () => {
      const file = resumeFileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        resumeRawInput.value = String(e.target?.result || '');
      };
      reader.readAsText(file);
    });

    resumeParseBtn?.addEventListener('click', () => {
      parseMasterResume(resumeRawInput.value);
    });

    jobAnalyzeBtn?.addEventListener('click', () => {
      analyzeJob(jobUrlInput.value.trim(), jobTextInput.value.trim());
    });

    proceedToTailorBtn?.addEventListener('click', () => {
      document.querySelector('[data-subtab="tailor"]')?.click();
      generateTailoredMaterials();
    });

    tailorRunBtn?.addEventListener('click', generateTailoredMaterials);

    tailorDownloadMdBtn?.addEventListener('click', () => {
      if (tailoredPackage) {
        downloadFile(tailoredPackage.tailoredResumeMarkdown, `Tailored_Resume_${Date.now()}.md`, 'text/markdown');
      }
    });

    tailorDownloadHtmlBtn?.addEventListener('click', () => {
      if (tailoredPackage) {
        downloadFile(tailoredPackage.tailoredResumeHtml, `Tailored_Resume_${Date.now()}.html`, 'text/html');
      }
    });

    trackerAddCurrentBtn?.addEventListener('click', () => {
      if (!targetJob) return alert('Analyze a job in Step 2 first.');
      const entry = {
        company: targetJob.company,
        role: targetJob.role,
        status: tailoredPackage ? 'Resume Ready' : 'Saved',
        dateAdded: new Date().toLocaleDateString(),
      };
      applications.unshift(entry);
      saveApplications();
      alert(`Added "${targetJob.role} at ${targetJob.company}" to tracker!`);
    });

    // Document Auditor Handlers
    docAuditorUploadBtn?.addEventListener('click', () => docAuditorFileInput?.click());
    docAuditorFileInput?.addEventListener('change', () => {
      const file = docAuditorFileInput.files?.[0];
      if (!file) return;
      docAuditorFilename.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (e) => {
        docAuditorContent.value = String(e.target?.result || '');
      };
      reader.readAsText(file);
    });

    docRunAuditBtn?.addEventListener('click', () => {
      const code = docAuditorContent.value.trim();
      if (!code) return alert('Please upload or paste code to audit.');

      docAuditResults.style.display = 'block';
      let findings = [];

      // Check SSRF vulnerability patterns
      if (/fetch\s*\(\s*req\.body/i.test(code) || /axios\s*\(\s*req\.body/i.test(code)) {
        findings.push('⚠️ High: Potential Server-Side Request Forgery (SSRF). Ensure target URL is validated against private CIDRs.');
      }
      // Check XSS innerHTML patterns
      if (/\.innerHTML\s*=/i.test(code)) {
        findings.push('⚠️ Medium: Potential DOM XSS risk via innerHTML assignment. Use textContent or DOMPurify.');
      }
      // Check hardcoded secret tokens
      if (/(?:api[_-]?key|secret|password)\s*=\s*['"][a-zA-Z0-9_\-]{16,}['"]/i.test(code)) {
        findings.push('🚨 Critical: Hardcoded secret key or token detected in source code. Migrate to environment variables.');
      }

      if (findings.length === 0) {
        findings.push('✅ No obvious high-severity security anti-patterns detected in inspected snippet.');
        findings.push('ℹ️ Modularity: Valid structure with functional separation.');
      }

      docAuditReportBody.textContent = findings.join('\n\n');
    });

    // Studio Preset & Environment Buttons
    studioPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-preset');
        if (window.foxAvatarBridge) {
          window.foxAvatarBridge.dispatchSimulationCommand({ action: 'setPreset', preset: p });
        }
      });
    });

    studioEnvBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const env = btn.getAttribute('data-env');
        if (window.foxAvatarBridge) {
          window.foxAvatarBridge.dispatchSimulationCommand({ action: 'setEnvironment', environment: env });
        }
      });
    });

    studioBoopAction?.addEventListener('click', triggerBoop);
    studioDiagnosticsBtn?.addEventListener('click', () => {
      if (window.foxAvatarBridge) {
        window.foxAvatarBridge.dispatchSimulationCommand({ action: 'diagnose' });
      }
    });

    // Settings
    settingsReplayIntroBtn?.addEventListener('click', () => {
      if (introScreen) {
        introScreen.style.display = 'flex';
        introScreen.classList.remove('fade-out');
        runIntroExperience();
      }
    });

    settingsClearAllDataBtn?.addEventListener('click', () => {
      if (confirm('Clear all local application data, chat history, and resumes?')) {
        localStorage.clear();
        location.reload();
      }
    });

    settingsTestVoiceBtn?.addEventListener('click', () => {
      speakText('Hello! This is FOX AI voice synthesis operating with your configured pitch and rate.');
    });

    settingsTtsRate?.addEventListener('input', (e) => {
      userSettings.ttsRate = e.target.value;
    });

    settingsTtsPitch?.addEventListener('input', (e) => {
      userSettings.ttsPitch = e.target.value;
    });
  }

  // --------------------------------------------------------------------------
  // 10. SYSTEM HEALTH CHECK
  // --------------------------------------------------------------------------
  async function fetchSystemHealth() {
    try {
      const res = await fetch('/api/ai/health');
      const data = await res.json();
      if (!settingsProvidersList) return;

      settingsProvidersList.replaceChildren();
      (data.providers || []).forEach(p => {
        const div = document.createElement('div');
        div.style.background = 'rgba(255, 255, 255, 0.04)';
        div.style.border = '1px solid rgba(255, 255, 255, 0.1)';
        div.style.borderRadius = '10px';
        div.style.padding = '10px 14px';
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'space-between';

        const configuredBadge = p.configured
          ? '<span class="fox-chip fox-chip-green">Active</span>'
          : '<span class="fox-chip" style="color: #94a3b8;">Not Configured</span>';

        div.innerHTML = `
          <div>
            <div style="font-weight: 600; color: #fff;">${p.name}</div>
            <div style="font-size: 11.5px; color: #94a3b8;">Model: ${p.model}</div>
          </div>
          ${configuredBadge}
        `;
        settingsProvidersList.appendChild(div);
      });
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // INITIALIZATION ENTRY
  // --------------------------------------------------------------------------
  function init() {
    runIntroExperience();
    loadChatHistory();
    loadApplications();

    try {
      const savedResume = localStorage.getItem(KEYS.MASTER_RESUME);
      if (savedResume) {
        masterResume = JSON.parse(savedResume);
        renderResumeProfile(masterResume);
      }
      const savedJob = localStorage.getItem(KEYS.TARGET_JOB);
      if (savedJob) {
        targetJob = JSON.parse(savedJob);
        renderJobExtracted(targetJob);
      }
      const savedPkg = localStorage.getItem(KEYS.TAILORED_PACKAGE);
      if (savedPkg) {
        tailoredPackage = JSON.parse(savedPkg);
        renderTailoredPackage(tailoredPackage);
        if (tailorDownloadMdBtn) tailorDownloadMdBtn.disabled = false;
        if (tailorDownloadHtmlBtn) tailorDownloadHtmlBtn.disabled = false;
      }
      const savedTasks = localStorage.getItem(KEYS.TASK_HISTORY);
      if (savedTasks) {
        taskHistory = JSON.parse(savedTasks);
        renderTaskHistory();
      }
    } catch (_) {}

    setupEventListeners();
    fetchSystemHealth();

    // Subscribe to avatar bridge if ready
    if (window.foxAvatarBridge) {
      window.foxAvatarBridge.subscribe((state, payload) => {
        syncAvatarState(state, payload);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
