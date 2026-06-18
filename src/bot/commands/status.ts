import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { healthService } from "../../services/healthService";
import * as alertRepo from "../../db/alertRepository";
import * as productRepo from "../../db/productRepository";

export const statusCommand = {
  data: new SlashCommandBuilder()
    .setName("status")
    .setDescription("Show inventory monitor system status"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply();

    const [products, recentAlerts] = await Promise.all([
      productRepo.getAllActiveProducts(),
      alertRepo.getRecentAlerts(5),
    ]);

    const health = healthService.getStatus();
    const retailers = [...new Set(products.map((p) => p.retailer))];

    const embed = new EmbedBuilder()
      .setTitle("📊 System Status")
      .setColor(0x5865f2)
      .addFields(
        { name: "Tracked Products", value: String(products.length), inline: true },
        { name: "Retailers", value: String(retailers.length), inline: true },
        { name: "Uptime", value: `${Math.floor(health.uptimeSeconds / 60)}m`, inline: true },
        {
          name: "Last Poll",
          value: health.lastPollAt
            ? `<t:${Math.floor(new Date(health.lastPollAt).getTime() / 1000)}:R>`
            : "Not polled yet",
          inline: true,
        },
        { name: "Recent Alerts", value: String(recentAlerts.length), inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
