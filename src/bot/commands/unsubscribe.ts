import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { subscriptionService } from "../../services/subscriptionService";
import * as productRepo from "../../db/productRepository";

export const unsubscribeCommand = {
  data: new SlashCommandBuilder()
    .setName("unsubscribe")
    .setDescription("Unsubscribe from alerts for a product")
    .addStringOption((opt) =>
      opt
        .setName("product_id")
        .setDescription("The product ID to unsubscribe from")
        .setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const productId = interaction.options.getString("product_id", true).trim();
    const product = await productRepo.getProductById(productId);

    const removed = await subscriptionService.unsubscribe(interaction.user.id, productId);

    if (!removed) {
      await interaction.editReply(`❌ No active subscription found for product \`${productId}\`.`);
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle("✅ Unsubscribed")
      .setDescription(
        product
          ? `Removed alerts for **${product.name}**.`
          : `Removed alerts for product \`${productId}\`.`,
      )
      .setColor(0xff4444);

    await interaction.editReply({ embeds: [embed] });
  },
};
