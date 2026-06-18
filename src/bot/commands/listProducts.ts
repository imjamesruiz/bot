import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import * as productRepo from "../../db/productRepository";
import * as snapshotRepo from "../../db/snapshotRepository";

const STATUS_EMOJI: Record<string, string> = {
  IN_STOCK: "🟢",
  OUT_OF_STOCK: "🔴",
  PREORDER: "🔵",
  BACKORDER: "🟡",
  UNKNOWN: "⚪",
};

export const listProductsCommand = {
  data: new SlashCommandBuilder()
    .setName("products")
    .setDescription("List all tracked products and their current status"),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply();

    const products = await productRepo.getAllActiveProducts();

    if (products.length === 0) {
      await interaction.editReply("No products are currently being tracked.");
      return;
    }

    const snapshots = await Promise.all(
      products.map((p) => snapshotRepo.getLatestSnapshot(p.id)),
    );

    const lines = products.map((p, i) => {
      const snap = snapshots[i];
      const status = snap?.stockStatus ?? "UNKNOWN";
      const emoji = STATUS_EMOJI[status] ?? "⚪";
      const price = snap?.price != null ? ` — $${snap.price.toFixed(2)}` : "";
      return `${emoji} **${p.retailer.replace("_", " ")}** — ${p.name}${price}\n\`ID: ${p.id}\``;
    });

    // Split into chunks to respect Discord's 4096-char embed limit
    const chunks: string[][] = [[]];
    for (const line of lines) {
      const last = chunks[chunks.length - 1];
      if (last.join("\n").length + line.length > 3800) {
        chunks.push([line]);
      } else {
        last.push(line);
      }
    }

    const embeds = chunks.map((chunk, i) =>
      new EmbedBuilder()
        .setTitle(i === 0 ? `📦 Tracked Products (${products.length})` : null)
        .setDescription(chunk.join("\n\n"))
        .setColor(0x5865f2),
    );

    await interaction.editReply({ embeds: embeds.slice(0, 10) });
  },
};
