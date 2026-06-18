import { REST, Routes } from "discord.js";
import { env } from "../utils/env";
import { logger } from "../utils/logger";
import { statusCommand } from "./commands/status";
import { listProductsCommand } from "./commands/listProducts";
import { subscribeCommand } from "./commands/subscribe";
import { unsubscribeCommand } from "./commands/unsubscribe";
import { latestCommand } from "./commands/latest";

export const commands = [
  statusCommand,
  listProductsCommand,
  subscribeCommand,
  unsubscribeCommand,
  latestCommand,
];

export async function registerSlashCommands(): Promise<void> {
  const rest = new REST().setToken(env.DISCORD_BOT_TOKEN);
  const body = commands.map((c) => c.data.toJSON());

  logger.info("DISCORD_COMMANDS_REGISTERING", { count: body.length });

  await rest.put(
    Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID),
    { body },
  );

  logger.info("DISCORD_COMMANDS_REGISTERED");
}
