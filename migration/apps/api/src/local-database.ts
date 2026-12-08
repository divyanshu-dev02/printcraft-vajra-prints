export function requireLocalDatabase(value: string) {
  const url = new URL(value);
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost", "postgres"].includes(url.hostname) ||
    url.pathname !== "/printcraft_migration"
  ) {
    throw new Error(
      "The demo only accepts a local printcraft_migration Postgres database.",
    );
  }
}
