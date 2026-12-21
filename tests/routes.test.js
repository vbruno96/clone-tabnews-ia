import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startServer } from "./helpers/server.js";

describe("Servidor Next.js (produção)", () => {
  let server;

  beforeAll(async () => {
    server = await startServer();
  });

  afterAll(async () => {
    await server?.stop();
  });

  it('retorna 200 e mostra "Em construção" na home', async () => {
    const response = await fetch(`${server.baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Em construção");
  });

  it("retorna 404 para um endereço que não existe", async () => {
    const response = await fetch(`${server.baseUrl}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
