import { Client } from "pg";

function shouldUseDatabaseUrlSSL(databaseUrl) {
  if (!databaseUrl) {
    return false;
  }

  try {
    const url = new URL(databaseUrl);
    const sslMode = url.searchParams.get("sslmode");

    if (sslMode === "disable") {
      return false;
    }

    if (sslMode && sslMode !== "prefer" && sslMode !== "allow") {
      return true;
    }

    const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(
      url.hostname,
    );
    return !isLocalHost;
  } catch {
    return Boolean(process.env.VERCEL);
  }
}

function getSSLValues() {
  if (process.env.POSTGRES_CA) {
    return {
      ca: process.env.POSTGRES_CA,
    };
  }

  if (process.env.POSTGRES_SSL === "false") {
    return false;
  }

  if (
    process.env.POSTGRES_SSL === "true" ||
    shouldUseDatabaseUrlSSL(process.env.DATABASE_URL)
  ) {
    return {
      rejectUnauthorized: false,
    };
  }

  return false;
}

function getConnectionConfig() {
  const ssl = getSSLValues();

  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl,
  };
}

async function getNewClient() {
  const client = new Client(getConnectionConfig());
  await client.connect();
  return client;
}

async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    return await client.query(queryObject);
  } finally {
    await client?.end();
  }
}

const database = {
  query,
  getNewClient,
};

export default database;
