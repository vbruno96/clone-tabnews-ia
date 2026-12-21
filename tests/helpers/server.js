import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

function loadEnvDevelopment() {
  const envPath = path.resolve(process.cwd(), ".env.development");
  const envFromFile = {};

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) {
        continue;
      }

      const separatorIndex = line.indexOf("=");
      if (separatorIndex === -1) {
        continue;
      }

      const key = line.slice(0, separatorIndex).trim();
      let value = line.slice(separatorIndex + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      envFromFile[key] = value;
    }
  }

  return {
    ...envFromFile,
    ...process.env,
  };
}

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

async function waitForServer(
  url,
  serverProcess,
  getStderr,
  timeoutMs = 30_000,
) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) {
      throw new Error(
        `Servidor encerrou inesperadamente (código ${serverProcess.exitCode}):\n${getStderr()}`,
      );
    }

    try {
      const response = await fetch(url);
      if (response.status > 0) {
        return;
      }
    } catch {
      // Servidor ainda subindo
    }

    await delay(150);
  }

  throw new Error(
    `Timeout aguardando o servidor responder em ${url}:\n${getStderr()}`,
  );
}

async function stopServer(serverProcess) {
  if (!serverProcess || serverProcess.exitCode !== null) {
    return;
  }

  const exitPromise = new Promise((resolve) => {
    serverProcess.once("exit", resolve);
  });

  serverProcess.kill("SIGTERM");

  const finished = await Promise.race([
    exitPromise.then(() => true),
    delay(5_000).then(() => false),
  ]);

  if (!finished && serverProcess.exitCode === null) {
    serverProcess.kill("SIGKILL");
    await exitPromise;
  }
}

export async function startServer() {
  const port = await getAvailablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.resolve(
    process.cwd(),
    "node_modules/next/dist/bin/next",
  );

  let stderr = "";
  const serverProcess = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: process.cwd(),
      env: loadEnvDevelopment(),
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  serverProcess.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForServer(baseUrl, serverProcess, () => stderr);
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  return {
    baseUrl,
    stop: () => stopServer(serverProcess),
  };
}
