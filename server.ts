import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { spawn, execSync } from "child_process";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Clean up any orphaned server.py processes before spawning
  try {
    console.log("[Proxy Gateway] Cleaning up any orphaned server.py processes...");
    execSync("pkill -9 -f server.py || true");
  } catch (err: any) {
    console.warn("[Proxy Gateway] Clean up warning:", err.message);
  }

  // Spawn Python backend process running on port 5000
  let pythonProcess: any = null;

  const spawnPython = (binary: string) => {
    console.log(`[Proxy Gateway] Attempting to spawn Python backend via: ${binary}`);
    pythonProcess = spawn(binary, ["server.py"], {
      stdio: "inherit",
    });

    pythonProcess.on("error", (err: any) => {
      console.error(`[Proxy Gateway] Failed to start Python backend via ${binary}:`, err.message);
      if (err.code === "ENOENT" && binary === "python3") {
        console.log("[Proxy Gateway] 'python3' command not found, trying fallback 'python' command...");
        spawnPython("python");
      }
    });

    pythonProcess.on("exit", (code: number | null, signal: string | null) => {
      console.log(`[Proxy Gateway] Python process (${binary}) exited with code ${code} and signal ${signal}`);
    });
  };

  spawnPython("python3");

  // Ensure child process is killed on main process exit
  const cleanUp = () => {
    if (pythonProcess) {
      console.log("[Proxy Gateway] Terminating Python child process...");
      pythonProcess.kill();
    }
  };

  process.on("exit", cleanUp);
  process.on("SIGINT", () => {
    cleanUp();
    process.exit();
  });
  process.on("SIGTERM", () => {
    cleanUp();
    process.exit();
  });

  // Express body parsing middleware for proxy fallback
  app.use(express.json());

  // Logging middleware for development
  app.use((req, res, next) => {
    console.log(`[Proxy Gateway] ${req.method} ${req.url}`);
    next();
  });

  // ==================== PYTHON BACKEND API PROXY ====================
  app.all("/api/*", async (req, res) => {
    const targetUrl = `http://127.0.0.1:5000${req.originalUrl || req.url}`;
    const method = req.method;

    // Build forwarded headers - filter out hop-by-hop and transport-specific headers
    const headers: Record<string, string> = {};
    const omitHeaders = ["host", "connection", "content-length", "accept-encoding", "content-encoding", "transfer-encoding"];
    for (const [key, val] of Object.entries(req.headers)) {
      if (val !== undefined && !omitHeaders.includes(key.toLowerCase())) {
        headers[key] = Array.isArray(val) ? val.join(", ") : val;
      }
    }
    // Ensure content type is JSON
    headers["content-type"] = "application/json";

    try {
      const fetchOptions: RequestInit = {
        method,
        headers,
      };

      if (!["GET", "HEAD"].includes(method)) {
        fetchOptions.body = JSON.stringify(req.body);
      }

      const response = await fetch(targetUrl, fetchOptions);
      
      const status = response.status;
      const data = await response.json();
      res.status(status).json(data);
    } catch (err: any) {
      console.error(`Proxy failure to Python server at ${targetUrl}:`, err.message);
      res.status(502).json({
        error: "Gateway Error: Unable to reach Python backend service",
        details: err.message
      });
    }
  });

  // ==================== FRONTEND STATIC SERVING & DEV MIDDLEWARE ====================

  // Serve Vite or Static files depending on environment
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start listening on 0.0.0.0:3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Node-Python Gateway Proxy listening on http://localhost:${PORT}`);
  });
}

startServer();

