import axios from "axios";
import { EmbedBuilder, TextChannel } from "discord.js";
import { Alert } from "../../types/alert";
import { Product } from "../../types/product";
import { ProductSnapshot } from "../../types/snapshot";
import { env } from "../../utils/env";
import { logger } from "../../utils/logger";
import { getDiscordClient } from "../discordClient";

const COLORS = {
  RESTOCK: 0x00c851,
  OUT_OF_STOCK: 0xff4444,
  PRICE_CHANGE: 0xffbb33,
} as const;

const TITLES = {
  RESTOCK: "🚨 Restock Alert",
  OUT_OF_STOCK: "📦 Out of Stock",
  PRICE_CHANGE: "💰 Price Change",
} as const;

function buildEmbed(alert: Alert, product: Product, snapshot: ProductSnapshot): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(TITLES[alert.alertType])
    .setColor(COLORS[alert.alertType])
    .setURL(snapshot.url)
    .setTimestamp(new Date(snapshot.checkedAt));

  embed.addFields(
    { name: "Product", value: snapshot.name, inline: false },
    { name: "Retailer", value: product.retailer.replace("_", " "), inline: true },
  );

  if (alert.alertType === "RESTOCK" || alert.alertType === "OUT_OF_STOCK") {
    embed.addFields({
      name: "Status",
      value: snapshot.stockStatus.replace("_", " "),
      inline: true,
    });
  }

  if (snapshot.price !== null) {
    const priceStr = `$${snapshot.price.toFixed(2)}`;
    if (alert.alertType === "PRICE_CHANGE" && alert.previousPrice !== null && alert.previousPrice !== undefined) {
      embed.addFields({
        name: "Price",
        value: `~~$${alert.previousPrice.toFixed(2)}~~ → **${priceStr}**`,
        inline: true,
      });
    } else {
      embed.addFields({ name: "Price", value: priceStr, inline: true });
    }
  }

  embed.addFields({ name: "Buy Now", value: `[View Product](${snapshot.url})`, inline: false });

  if (snapshot.imageUrl) embed.setThumbnail(snapshot.imageUrl);

  return embed;
}

export async function sendDiscordAlert(
  alert: Alert,
  product: Product,
  snapshot: ProductSnapshot,
): Promise<void> {
  const embed = buildEmbed(alert, product, snapshot);

  if (env.DISCORD_WEBHOOK_URL) {
    await axios.post(env.DISCORD_WEBHOOK_URL, { embeds: [embed.toJSON()] });
    logger.info("DISCORD_WEBHOOK_SENT", { alertId: alert.id });
    return;
  }

  // Fallback: send via bot to the configured alert channel
  const client = getDiscordClient();
  const channel = await client.channels.fetch(env.DISCORD_ALERT_CHANNEL_ID);
  if (!channel?.isTextBased()) {
    throw new Error(`Alert channel ${env.DISCORD_ALERT_CHANNEL_ID} is not a text channel`);
  }
  await (channel as TextChannel).send({ embeds: [embed] });
  logger.info("DISCORD_BOT_ALERT_SENT", { alertId: alert.id });
}
