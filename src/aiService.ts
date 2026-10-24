import { GoogleGenAI } from "@google/genai";
import { generateLocalResponse, SimulationCommand } from "./localAiEngine.js";

export interface ChatMessage {
  role: 'user' | 'assistant' | 'model';
  content: string;
}

export interface ChatResult {
  ok: boolean;
  answer?: string;
  provider?: string;
  model?: string;
  command?: SimulationCommand;
  groundingSources?: Array<{ title?: string; uri?: string }>;
  fallbackUsed?: boolean;
  reason?: string;
  status?: number;
  message?: string;
}

const TIMEOUT_MS = 30000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `You are FOX AI, an intelligent, versatile personal AI assistant and the interactive mind behind the 3D Mochi-Puff companion avatar.
Your core strengths:
1. Clear, thoughtful answers across programming, architecture, creative tasks, math, cybersecurity, and general science.
2. In-depth understanding of the 3D Mochi-Puff fur physics simulation, WebGL2/GPGPU Verlet particle integration, Marschner dual-specular hair BSDF, and real-time AR camera computer vision.
3. Concise, polite, and well-structured formatting: use markdown headers, bullet points, and code blocks with explicit language identifiers when providing code.
4. When uncertain or when an action cannot be performed locally, state limitations honestly.`;

export async function askGemini(
  message: string,
  history: ChatMessage[] = [],
  modelPreference?: string
): Promise<ChatResult> {
  const client = getGeminiClient();
  const model = modelPreference || process.env.GEMINI_MODEL || "gemini-3.8-flash";

  if (!client) {
    return {
      ok: false,
      reason: "missing_key",
      message: "Gemini API key is not configured.",
    };
  }

  // Build formatted multi-turn contents for Gemini SDK
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const item of history) {
    if (item && typeof item.content === 'string' && item.content.trim()) {
      const role = (item.role === 'assistant' || item.role === 'model') ? 'model' : 'user';
      contents.push({
        role,
        parts: [{ text: item.content.trim() }],
      });
    }
  }

  // Add the latest user prompt
  contents.push({
    role: 'user',
    parts: [{ text: message.trim() }],
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await client.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (typeof text !== 'string' || !text.trim()) {
      return {
        ok: false,
        reason: "empty_response",
        message: "Gemini returned an empty response.",
      };
    }

    const groundingChunks = (response.candidates?.[0] as any)?.groundingMetadata?.groundingChunks || [];
    const groundingSources: Array<{ title?: string; uri?: string }> = [];

    for (const chunk of groundingChunks) {
      if (chunk.web?.uri) {
        groundingSources.push({
          title: chunk.web.title || chunk.web.uri,
          uri: chunk.web.uri,
        });
      }
    }

    return {
      ok: true,
      answer: text.trim(),
      provider: "Gemini",
      model,
      groundingSources: groundingSources.length > 0 ? groundingSources : undefined,
    };
  } catch (error: any) {
    const isTimeout = error.name === "AbortError";
    const rawMsg = String(error.message || '');
    let cleanMsg = isTimeout ? "Gemini request timed out." : rawMsg;

    try {
      const parsed = JSON.parse(rawMsg);
      if (parsed.error?.message) {
        cleanMsg = parsed.error.message;
      }
    } catch {
      const match = rawMsg.match(/\{[\s\S]*"message"\s*:\s*"([^"]+)"[\s\S]*\}/);
      if (match && match[1]) {
        cleanMsg = match[1];
      }
    }

    console.error("[FOX AI] Gemini request failed:", cleanMsg);
    return {
      ok: false,
      reason: isTimeout ? "timeout" : "provider_error",
      message: cleanMsg,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// Fallback provider helper (DeepSeek / OpenRouter if configured)
async function askAlternativeProvider(
  providerId: 'deepseek' | 'openrouter',
  message: string,
  history: ChatMessage[] = []
): Promise<ChatResult> {
  const isDeepSeek = providerId === 'deepseek';
  const key = isDeepSeek ? process.env.DEEPSEEK_API_KEY : process.env.OPENROUTER_API_KEY;
  const model = isDeepSeek
    ? (process.env.DEEPSEEK_MODEL || "deepseek-flash")
    : (process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini");
  const url = isDeepSeek
    ? "https://api.deepseek.com/chat/completions"
    : "https://openrouter.ai/api/v1/chat/completions";

  if (!key || !key.trim()) {
    return {
      ok: false,
      reason: "missing_key",
      message: `${isDeepSeek ? 'DeepSeek' : 'OpenRouter'} API key is not configured.`,
    };
  }

  const messages = [
    { role: 'system', content: SYSTEM_INSTRUCTION },
    ...history.map((h) => ({
      role: h.role === 'assistant' ? 'assistant' : 'user',
      content: h.content,
    })),
    { role: 'user', content: message },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key.trim()}`,
        ...(isDeepSeek ? {} : {
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "FOX Assistant",
        }),
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
      }),
      signal: controller.signal,
    });

    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error?.message || data.message || `HTTP ${res.status}`;
      return {
        ok: false,
        reason: "provider_error",
        status: res.status,
        message: `${isDeepSeek ? 'DeepSeek' : 'OpenRouter'} error: ${errMsg}`,
      };
    }

    const answer = data.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) {
      return {
        ok: false,
        reason: "empty_response",
        message: `${isDeepSeek ? 'DeepSeek' : 'OpenRouter'} returned empty response.`,
      };
    }

    return {
      ok: true,
      answer: answer.trim(),
      provider: isDeepSeek ? "DeepSeek" : "OpenRouter",
      model,
    };
  } catch (err: any) {
    const isTimeout = err.name === "AbortError";
    return {
      ok: false,
      reason: isTimeout ? "timeout" : "network_error",
      message: isTimeout ? "Provider timed out." : err.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function processChat(
  message: string,
  history: ChatMessage[] = [],
  modelPreference?: string
): Promise<ChatResult> {
  // If user explicitly selected local zero-quota engine, skip cloud providers
  if (modelPreference === 'local' || modelPreference === 'fox-local') {
    const local = generateLocalResponse(message, history);
    return {
      ok: true,
      answer: local.answer,
      provider: "FOX Local Engine",
      model: "zero-quota-local-intelligence",
      command: local.command,
      fallbackUsed: true,
    };
  }

  // 1. Primary: Google Gemini
  const geminiResult = await askGemini(message, history, modelPreference);
  if (geminiResult.ok) {
    return geminiResult;
  }

  // 2. Secondary: DeepSeek (if key configured)
  if (process.env.DEEPSEEK_API_KEY?.trim()) {
    const deepSeekResult = await askAlternativeProvider('deepseek', message, history);
    if (deepSeekResult.ok) {
      return { ...deepSeekResult, fallbackUsed: true };
    }
  }

  // 3. Tertiary: OpenRouter (if key configured)
  if (process.env.OPENROUTER_API_KEY?.trim()) {
    const openRouterResult = await askAlternativeProvider('openrouter', message, history);
    if (openRouterResult.ok) {
      return { ...openRouterResult, fallbackUsed: true };
    }
  }

  // 4. Graceful Zero-API-Key Fallback: FOX Local Intelligence Engine
  console.log("[FOX AI] Cloud providers unavailable/quota-limited. Falling back to FOX Local Engine.");
  const local = generateLocalResponse(message, history);

  return {
    ok: true,
    answer: local.answer,
    provider: "FOX Local Engine",
    model: "zero-quota-local-intelligence",
    command: local.command,
    fallbackUsed: true,
  };
}

// Audio Transcription via Gemini API or fallback
export async function transcribeAudio(
  base64Audio: string,
  mimeType: string = 'audio/webm'
): Promise<{ ok: boolean; transcript?: string; error?: string }> {
  const client = getGeminiClient();
  if (!client) {
    return {
      ok: false,
      error: "Cloud transcription requires Gemini API key. Use browser Web Speech STT for zero-cost voice input."
    };
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Audio,
              },
            },
            {
              text: "Transcribe this spoken audio accurately. Output ONLY the verbatim transcribed text, without any additional comments or punctuation tags."
            }
          ]
        }
      ]
    });

    const transcript = response.text?.trim() || "";
    return {
      ok: true,
      transcript,
    };
  } catch (err: any) {
    return {
      ok: false,
      error: `Transcription failed: ${err.message}`
    };
  }
}

export function getProviderHealth() {
  return {
    online: true,
    activeModel: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    availableModels: [
      { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash (Search-Grounded)", provider: "Google" },
      { id: "gemini-4-argon", name: "Gemini 4 Argon (Deep Reasoning)", provider: "Google" },
      { id: "gemini-3.1-flash-lite", name: "Gemini 3.1 Flash-Lite (Fast)", provider: "Google" },
      { id: "local", name: "FOX Local Zero-Quota Engine", provider: "Local" }
    ],
    providers: [
      {
        name: "Gemini",
        id: "gemini",
        model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      },
      {
        name: "DeepSeek",
        id: "deepseek",
        model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
        configured: Boolean(process.env.DEEPSEEK_API_KEY?.trim()),
      },
      {
        name: "OpenRouter",
        id: "openrouter",
        model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
        configured: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
      },
      {
        name: "FOX Local Engine",
        id: "local",
        model: "zero-quota-local-intelligence",
        configured: true,
      }
    ],
    disabledProviders: ["OpenAI"],
  };
}
