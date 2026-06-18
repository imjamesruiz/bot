import { Client, GatewayIntentBits, ChatInputCommandInteraction, Events } from "discord.js";
import { env } from "../utils/env";
import { logger } from "../utils/logger";
import { commands, registerSlashCommands } from "./registerCommands";

let client: Client | null = null;

export function getDiscordClient(): Client {
  if (!client) throw new Error("Discord client is not initialized");
  return client;
}

export async function startDiscordBot(): Promise<void> {
  client = new Client({ intents: [GatewayIntentBits.Guilds] });

  client.once(Events.ClientReady, async (ready) => {
    logger.info("DISCORD_BOT_READY", { tag: ready.user.tag });
    await registerSlashCommands();
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = commands.find((c) => c.data.name === interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction as ChatInputCommandInteraction);
    } catch (err) {
      logger.error("DISCORD_COMMAND_FAILED", {
        command: interaction.commandName,
        error: err instanceof Error ? err.message : String(err),
      });

      const msg = { content: "An error occurred while running this command.", ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(msg);
      } else {
        await interaction.reply(msg);
      }
    }
  });

  await client.login(env.DISCORD_BOT_TOKEN);
}

export async function stopDiscordBot(): Promise<void> {
  if (client) {
    await client.destroy();
    client = null;
    logger.info("DISCORD_BOT_STOPPED");
  }
}
