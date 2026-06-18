import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import * as alertRepo from "../../db/alertRepository";

const TYPE_EMOJI: Record<string, string> = {
  RESTOCK: "🟢",
  OUT_OF_STOCK: "🔴",
  PRICE_CHANGE: "💰",
};

export const latestCommand = {
  data: new SlashCommandBuilder()
    .setName("latest")
    .setDescription("Show the most recent alerts"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply();

    const alerts = await alertRepo.getRecentAlerts(10);

    if (alerts.length === 0) {
      await interaction.editReply("No alerts have been sent yet.");
      return;
    }

    const lines = alerts.map((a) => {
      const emoji = TYPE_EMOJI[a.alertType] ?? "🔔";
      const ts = `<t:${Math.floor(new Date(a.createdAt).getTime() / 1000)}:R>`;
      let detail = "";
      if (a.alertType === "PRICE_CHANGE" && a.previousPrice != null && a.currentPrice != null) {
        detail = ` — ~~$${a.previousPrice.toFixed(2)}~~ → **$${a.currentPrice.toFixed(2)}**`;
      } else if (a.currentStatus) {
        detail = ` — ${a.currentStatus.replace("_", " ")}`;
      }
      return `${emoji} **${a.retailer.replace("_", " ")}** — \`${a.productId}\`${detail} ${ts}`;
    });

    const embed = new EmbedBuilder()
      .setTitle("🔔 Recent Alerts")
      .setDescription(lines.join("\n"))
      .setColor(0x5865f2)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
