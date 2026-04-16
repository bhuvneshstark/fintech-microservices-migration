import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ─── Request Logs Store ──────────────────────────
interface RequestLog {
  id: string;
  method: string;
  path: string;
  service: string;
  statusCode: number;
  responseTime: number;
  timestamp: string;
}

const requestLogs: RequestLog[] = [];
let totalRequests = 0;
let totalErrors = 0;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 100; // requests per minute
const RATE_WINDOW = 60 * 1000;

// ─── Rate Limiting Middleware ────────────────────
function rateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  let entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_WINDOW };
    rateLimitMap.set(ip, entry);
  }

  entry.count++;

  if (entry.count > RATE_LIMIT) {
    totalErrors++;
    res.status(429).json({ error: "Rate limit exceeded. Try again later." });
    return;
  }

  next();
}

// ─── Request Logging Middleware ──────────────────
function requestLogger(req: express.Request, res: express.Response, next: express.NextFunction) {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    totalRequests++;
    if (res.statusCode >= 400) totalErrors++;

    const log: RequestLog = {
      id: `log_${Date.now().toString(36)}`,
      method: req.method,
      path: req.path,
      service: "api-gateway",
      statusCode: res.statusCode,
      responseTime: duration,
      timestamp: new Date().toISOString(),
    };

    requestLogs.unshift(log);
    if (requestLogs.length > 100) requestLogs.pop();
  });
  next();
}

app.use(requestLogger);
app.use(rateLimiter);

// ─── Health Check ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    service: "api-gateway",
    status: "healthy",
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── Proxy Endpoint ──────────────────────────────
app.post("/proxy", async (req, res) => {
  const { service, method, path: targetPath, body } = req.body;

  const servicePorts: Record<string, number> = {
    "auth-service": 3002,
    "payment-service": 3003,
    "transaction-service": 3004,
  };

  const port = servicePorts[service];
  if (!port) {
    return res.status(400).json({ error: `Unknown service: ${service}` });
  }

  try {
    const url = `/api${targetPath}?XTransformPort=${port}`;
    const options: RequestInit = {
      method: method || "GET",
      headers: { "Content-Type": "application/json" },
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    res.status(502).json({ error: `Failed to reach ${service}`, details: String(error) });
  }
});

// ─── Metrics ─────────────────────────────────────
app.get("/metrics", (_req, res) => {
  const errorRate = totalRequests > 0 ? ((totalErrors / totalRequests) * 100).toFixed(2) : "0.00";
  res.json({
    totalRequests,
    totalErrors,
    errorRate: `${errorRate}%`,
    activeConnections: rateLimitMap.size,
    requestLogsCount: requestLogs.length,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ─── Request Logs ────────────────────────────────
app.get("/logs", (_req, res) => {
  const limit = parseInt(_req.query.limit as string) || 50;
  res.json({
    logs: requestLogs.slice(0, limit),
    total: requestLogs.length,
  });
});

// ─── Start Server ────────────────────────────────
app.listen(PORT, () => {
  console.log(`[API Gateway] Running on port ${PORT}`);
});
