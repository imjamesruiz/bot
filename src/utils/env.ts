import dotenv from "dotenv";
dotenv.config();

export const env = {
  get DISCORD_BOT_TOKEN() {
    return process.env.DISCORD_BOT_TOKEN ?? "";
  },
  get DISCORD_CLIENT_ID() {
    return process.env.DISCORD_CLIENT_ID ?? "";
  },
  get DISCORD_GUILD_ID() {
    return process.env.DISCORD_GUILD_ID ?? "";
  },
  get DISCORD_ALERT_CHANNEL_ID() {
    return process.env.DISCORD_ALERT_CHANNEL_ID ?? "";
  },
  get DISCORD_WEBHOOK_URL() {
    return process.env.DISCORD_WEBHOOK_URL ?? "";
  },
  get MONGODB_URI() {
    return process.env.MONGODB_URI ?? "";
  },
  get MONGODB_DB_NAME() {
    return process.env.MONGODB_DB_NAME ?? "inventory-monitor";
  },
  get WALMART_API_KEY() {
    return process.env.WALMART_API_KEY ?? "";
  },
  get TARGET_STORE_ID() {
    return process.env.TARGET_STORE_ID ?? "3991";
  },
  get POLL_INTERVAL_SECONDS() {
    return parseInt(process.env.POLL_INTERVAL_SECONDS ?? "60", 10);
  },
  get PORT() {
    return parseInt(process.env.PORT ?? "3000", 10);
  },
  get NODE_ENV() {
    return process.env.NODE_ENV ?? "development";
  },
  get DISCORD_ADMIN_USER_IDS(): string[] {
    return (process.env.DISCORD_ADMIN_USER_IDS ?? "").split(",").filter(Boolean);
  },
};

export function validateEnv(): void {
  const required: Array<keyof typeof env> = [
    "DISCORD_BOT_TOKEN",
    "DISCORD_CLIENT_ID",
    "DISCORD_GUILD_ID",
    "DISCORD_ALERT_CHANNEL_ID",
    "MONGODB_URI",
  ];

  const missing = required.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}
