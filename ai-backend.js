const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(express.json({ limit: "20kb" }));

const PORT = Number(process.env.AI_PORT) || 3001;
const TIMEOUT_MS = 30000;

// Gemini first, then DeepSeek, then optional OpenRouter.
// OpenAI is intentionally disabled.
const providers = [
  {
    name: "Gemini",
    id: "gemini",
    key: "GEMINI_API_KEY",
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    url: "https://generativelanguage.googleapis.com/v1beta/models/",
    buildRequest(message) {
      return {
        url:
          this.url +
          encodeURIComponent(this.model) +
          ":generateContent?key=" +
          encodeURIComponent(process.env[this.key]),
        body: {
          contents: [{ parts: [{ text: message }] }],
        },
        headers: { "Content-Type": "application/json" },
      };
    },
    extractAnswer(data) {
      return (
        data.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || "")
          .join("") || ""
      );
    },
  },
  {
    name: "DeepSeek",
    id: "deepseek",
    key: "DEEPSEEK_API_KEY",
    model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
    url: "https://api.deepseek.com/chat/completions",
    buildRequest(message) {
      return {
        url: this.url,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env[this.key]}`,
        },
        body: {
          model: this.model,
          messages: [{ role: "user", content: message }],
          stream: false,
        },
      };
    },
    extractAnswer(data) {
      return data.choices?.[0]?.message?.content || "";
    },
  },
  {
    name: "OpenRouter",
    id: "openrouter",
    key: "OPENROUTER_API_KEY",
    model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
    url: "https://openrouter.ai/api/v1/chat/completions",
    buildRequest(message) {
      return {
        url: this.url,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env[this.key]}`,
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "FOX Assistant",
        },
        body: {
          model: this.model,
          messages: [{ role: "user", content: message }],
          stream: false,
        },
      };
    },
    extractAnswer(data) {
      return data.choices?.[0]?.message?.content || "";
    },
  },
];

function findProvider(id) {
  return providers.find((provider) => provider.id === id);
}

async function requestProvider(provider, message) {
  const key = process.env[provider.key];

  if (!key || !key.trim()) {
    return {
      ok: false,
      reason: "missing_key",
      message: `${provider.name} API key is not configured.`,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    TIMEOUT_MS
  );

  try {
    const request = provider.buildRequest(message);

    const response = await fetch(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify(request.body),
      signal: controller.signal,
    });

    const raw = await response.text();

    let data = {};

    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {};
    }

    if (!response.ok) {
      const apiMessage =
        data.error?.message ||
        data.message ||
        `HTTP ${response.status}`;

      // Keep diagnostics useful without exposing credentials.
      console.error(
        `[FOX] ${provider.name} failed: HTTP ${response.status}:`,
        String(apiMessage).slice(0, 500)
      );

      return {
        ok: false,
        reason: "provider_error",
        status: response.status,
        message:
          `${provider.name} returned HTTP ${response.status}: ` +
          String(apiMessage).slice(0, 250),
      };
    }

    const answer = provider.extractAnswer(data);

    if (typeof answer !== "string" || !answer.trim()) {
      return {
        ok: false,
        reason: "empty_response",
        message: `${provider.name} returned no text answer.`,
      };
    }

    return {
      ok: true,
      answer: answer.trim(),
      provider: provider.name,
      model: provider.model,
    };
  } catch (error) {
    const timedOut = error.name === "AbortError";

    console.error(
      `[FOX] ${provider.name} request failed:`,
      timedOut ? "Timeout" : error.message
    );

    return {
      ok: false,
      reason: timedOut ? "timeout" : "network_error",
      message: timedOut
        ? `${provider.name} request timed out.`
        : `${provider.name} could not be reached. Check network access.`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

// Check configuration, not actual provider availability.
app.get("/api/ai/health", (req, res) => {
  res.json({
    online: true,
    providers: providers.map((provider) => ({
      name: provider.name,
      id: provider.id,
      model: provider.model,
      configured: Boolean(
        process.env[provider.key]?.trim()
      ),
    })),
    disabledProviders: ["OpenAI"],
  });
});

// Test one provider independently using a real API request.
// Example: GET /api/ai/test/gemini
app.get("/api/ai/test/:id", async (req, res) => {
  const provider = findProvider(req.params.id);

  if (!provider) {
    return res.status(404).json({
      ok: false,
      error: "Unknown provider. Use gemini, deepseek, or openrouter.",
    });
  }

  const result = await requestProvider(
    provider,
    "Reply with exactly: FOX API TEST OK"
  );

  if (!result.ok) {
    return res.status(502).json({
      ok: false,
      provider: provider.name,
      model: provider.model,
      reason: result.reason,
      status: result.status,
      error: result.message,
    });
  }

  return res.json({
    ok: true,
    provider: result.provider,
    model: result.model,
    answer: result.answer,
  });
});

app.post("/api/ai/chat", async (req, res) => {
  const message =
    typeof req.body?.message === "string"
      ? req.body.message.trim()
      : "";

  if (!message) {
    return res.status(400).json({
      error: "Please enter a message.",
    });
  }

  if (message.length > 10000) {
    return res.status(413).json({
      error: "Message exceeds 10,000 characters.",
    });
  }

  const failures = [];

  for (const provider of providers) {
    const result = await requestProvider(provider, message);

    if (result.ok) {
      return res.json({
        answer: result.answer,
        provider: result.provider,
        model: result.model,
        fallbackUsed: failures.length > 0,
        previousFailures: failures.map((failure) => ({
          provider: failure.provider,
          reason: failure.reason,
        })),
      });
    }

    failures.push({
      provider: provider.name,
      reason: result.reason,
      message: result.message,
    });
  }

  console.error(
    "[FOX] Every configured provider failed:",
    failures
  );

  return res.status(503).json({
    error: "All FOX AI providers are currently unavailable.",
    details: failures.map((failure) => ({
      provider: failure.provider,
      reason: failure.reason,
      message: failure.message,
    })),
  });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(
    `FOX AI backend listening on http://127.0.0.1:${PORT}`
  );
});