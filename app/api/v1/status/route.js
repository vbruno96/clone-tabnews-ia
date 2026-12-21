import { NextResponse } from "next/server";
import database from "../../../../infra/database.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const updatedAt = new Date().toISOString();

  let client;
  try {
    client = await database.getNewClient();

    const databaseVersionResult = await client.query("SHOW server_version;");
    const databaseMaxConnectionsResult = await client.query(
      "SHOW max_connections;",
    );

    const databaseName = process.env.POSTGRES_DB || client.database;
    const databaseOpenedConnectionsResult = await client.query({
      text: "SELECT count(*)::int AS opened_connections FROM pg_stat_activity WHERE datname = $1;",
      values: [databaseName],
    });

    const databaseVersionValue = `${databaseVersionResult.rows[0].server_version}-errada`;
    const databaseMaxConnectionsValue = Number(
      databaseMaxConnectionsResult.rows[0].max_connections,
    );
    const databaseOpenedConnectionsValue =
      databaseOpenedConnectionsResult.rows[0].opened_connections;

    return NextResponse.json(
      {
        updated_at: updatedAt,
        dependencies: {
          database: {
            version: databaseVersionValue,
            max_connections: databaseMaxConnectionsValue,
            opened_connections: databaseOpenedConnectionsValue,
          },
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Erro ao consultar status do banco de dados:", error);
    return NextResponse.json(
      {
        updated_at: updatedAt,
        error: "Erro interno ao consultar o status do banco de dados.",
      },
      { status: 500 },
    );
  } finally {
    await client?.end();
  }
}
