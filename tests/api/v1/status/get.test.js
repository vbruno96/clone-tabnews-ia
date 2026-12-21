import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startServer } from "../../../helpers/server.js";

describe("GET /api/v1/status", () => {
  let server;

  beforeAll(async () => {
    server = await startServer();
  });

  afterAll(async () => {
    await server?.stop();
  });

  it("retorna 200 com data/hora atual e métricas reais do Postgres", async () => {
    const requestStartedAt = Date.now();
    const response = await fetch(`${server.baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    expect(body.updated_at).toBeDefined();
    const parsedUpdatedAt = new Date(body.updated_at);
    expect(parsedUpdatedAt.toISOString()).toBe(body.updated_at);
    expect(Math.abs(parsedUpdatedAt.getTime() - requestStartedAt)).toBeLessThan(
      10_000,
    );

    expect(body.dependencies.database.version).toBe("19.0");
    expect(Number.isInteger(body.dependencies.database.max_connections)).toBe(
      true,
    );
    expect(body.dependencies.database.max_connections).toBeGreaterThan(0);
    expect(
      Number.isInteger(body.dependencies.database.opened_connections),
    ).toBe(true);
    expect(
      body.dependencies.database.opened_connections,
    ).toBeGreaterThanOrEqual(1);
  });

  it("teste novo sem expect para validar o plugin do Vitest no ESLint", async () => {
    await fetch(`${server.baseUrl}/api/v1/status`);
  });
});
