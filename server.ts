import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { processChat, getProviderHealth, askGemini, transcribeAudio } from './src/aiService.js';
import { performResearch } from './src/researchService.js';
import {
  parseResumeText,
  analyzeJobDescription,
  generateTailoredPackage,
} from './src/jobResumeService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const app = express();
app.use(express.json({ limit: '5mb' }));

// Health checks
app.get(['/healthz', '/_ah/health'], (_req: Request, res: Response) => {
  res.status(200).type('text/plain').send('OK');
});

// AI & System Health
app.get('/api/ai/health', (_req: Request, res: Response) => {
  res.json(getProviderHealth());
});

app.get('/api/system/status', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    name: 'FOX AI',
    status: 'operational',
    version: '2.0.0-master',
    features: {
      chat: true,
      research: true,
      resumeJobs: true,
      mochiPuff3D: true,
      transcription: true,
      localZeroQuota: true,
    },
    providers: getProviderHealth(),
    timestamp: new Date().toISOString(),
  });
});

// Single-provider test
app.get('/api/ai/test/:id', async (req: Request, res: Response) => {
  const rawId = req.params.id;
  const providerId = (Array.isArray(rawId) ? rawId[0] : rawId || '').toLowerCase();
  if (providerId !== 'gemini' && providerId !== 'deepseek' && providerId !== 'openrouter' && providerId !== 'local') {
    res.status(404).json({
      ok: false,
      error: 'Unknown provider. Supported: gemini, deepseek, openrouter, local.',
    });
    return;
  }

  if (providerId === 'local') {
    res.json({
      ok: true,
      provider: 'FOX Local Engine',
      model: 'zero-quota-local-intelligence',
      answer: 'FOX LOCAL ENGINE OK',
    });
    return;
  }

  const result = await askGemini('Reply with exactly: FOX API TEST OK');
  if (!result.ok) {
    res.status(502).json({
      ok: false,
      provider: result.provider || 'Gemini',
      model: result.model,
      reason: result.reason,
      status: result.status,
      error: result.message,
    });
    return;
  }

  res.json({
    ok: true,
    provider: result.provider,
    model: result.model,
    answer: result.answer,
  });
});

// Primary Chat Endpoint
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const history = Array.isArray(req.body?.history) ? req.body.history : [];
  const model = typeof req.body?.model === 'string' ? req.body.model.trim() : undefined;

  if (!message) {
    res.status(400).json({ error: 'Please enter a message.' });
    return;
  }

  if (message.length > 50000) {
    res.status(413).json({ error: 'Message exceeds 50,000 characters.' });
    return;
  }

  const result = await processChat(message, history, model);

  if (result.ok) {
    res.json({
      answer: result.answer,
      provider: result.provider,
      model: result.model,
      command: result.command,
      groundingSources: result.groundingSources,
      fallbackUsed: Boolean(result.fallbackUsed),
    });
    return;
  }

  console.error('[FOX AI] All configured providers failed:', result.message);
  res.status(503).json({
    error: result.message || 'All FOX AI providers are currently unavailable.',
    reason: result.reason,
  });
});

// Deep Research & Search Grounding Endpoint
app.post('/api/ai/research', async (req: Request, res: Response) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  const deep = Boolean(req.body?.deep);

  if (!query) {
    res.status(400).json({ error: 'Please enter a research topic or question.' });
    return;
  }

  const result = await performResearch(query, deep);
  res.json(result);
});

// Audio Transcription Endpoint
app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
  const base64Audio = typeof req.body?.audio === 'string' ? req.body.audio.trim() : '';
  const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'audio/webm';

  if (!base64Audio) {
    res.status(400).json({ error: 'No audio data supplied.' });
    return;
  }

  const result = await transcribeAudio(base64Audio, mimeType);
  if (result.ok) {
    res.json({ ok: true, transcript: result.transcript });
  } else {
    res.status(500).json({ ok: false, error: result.error });
  }
});

// Resume Parsing Endpoint
app.post('/api/resume/parse', async (req: Request, res: Response) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';

  if (!text) {
    res.status(400).json({ error: 'No resume text provided.' });
    return;
  }

  try {
    const resume = await parseResumeText(text);
    res.json({ ok: true, resume });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Job Link / Text Extraction Endpoint
app.post('/api/jobs/analyze', async (req: Request, res: Response) => {
  const url = typeof req.body?.url === 'string' ? req.body.url.trim() : undefined;
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : undefined;

  if (!url && !text) {
    res.status(400).json({ error: 'Please provide either a job URL or job description text.' });
    return;
  }

  try {
    const job = await analyzeJobDescription({ url, text });
    res.json({ ok: true, job });
  } catch (err: any) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

// Resume Tailoring & Cover Letter Generation Endpoint
app.post('/api/resume/tailor', async (req: Request, res: Response) => {
  const resume = req.body?.resume;
  const job = req.body?.job;

  if (!resume || !job) {
    res.status(400).json({ error: 'Both master resume and job analysis are required to tailor.' });
    return;
  }

  try {
    const tailoredPackage = await generateTailoredPackage(resume, job);
    res.json({ ok: true, package: tailoredPackage });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.join(__dirname, 'dist');

  if (isProduction && fs.existsSync(distDir)) {
    app.use(express.static(distDir));

    app.get('/grass.html', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'grass.html'));
    });

    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`[FOX AI] Server running at http://${HOST}:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('[FOX AI] Failed to start server:', err);
  process.exit(1);
});
