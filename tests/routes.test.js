import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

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

describe("Servidor Next.js (produção)", () => {
  let serverProcess;
  let baseUrl;

  beforeAll(async () => {
    const port = await getAvailablePort();
    baseUrl = `http://127.0.0.1:${port}`;

    const nextBin = path.resolve(
      process.cwd(),
      "node_modules/next/dist/bin/next",
    );

    let stderr = "";
    serverProcess = spawn(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
      {
        cwd: process.cwd(),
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
  });

  afterAll(async () => {
    await stopServer(serverProcess);
  });

  it('retorna 200 e mostra "Em construção" na home', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Em construção");
  });

  it("retorna 404 para um endereço que não existe", async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
