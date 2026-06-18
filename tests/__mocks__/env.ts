export const env = {
  DISCORD_BOT_TOKEN: "test-bot-token",
  DISCORD_CLIENT_ID: "test-client-id",
  DISCORD_GUILD_ID: "test-guild-id",
  DISCORD_ALERT_CHANNEL_ID: "test-channel-id",
  DISCORD_WEBHOOK_URL: "",
  COSMOS_DB_ENDPOINT: "https://test.documents.azure.com:443/",
  COSMOS_DB_KEY: "test-key",
  COSMOS_DB_DATABASE_NAME: "test-db",
  WALMART_API_KEY: "test-walmart-key",
  TARGET_STORE_ID: "3991",
  POLL_INTERVAL_SECONDS: 60,
  PORT: 3000,
  NODE_ENV: "test",
  DISCORD_ADMIN_USER_IDS: [],
};

export function validateEnv(): void {}
