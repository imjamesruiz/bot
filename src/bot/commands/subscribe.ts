import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from "discord.js";
import { subscriptionService } from "../../services/subscriptionService";
import * as productRepo from "../../db/productRepository";

export const subscribeCommand = {
  data: new SlashCommandBuilder()
    .setName("subscribe")
    .setDescription("Subscribe to restock and price alerts for a product")
    .addStringOption((opt) =>
      opt
        .setName("product_id")
        .setDescription("The product ID to subscribe to (use /products to find IDs)")
        .setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const productId = interaction.options.getString("product_id", true).trim();
    const product = await productRepo.getProductById(productId);

    if (!product) {
      await interaction.editReply(`❌ No product found with ID \`${productId}\`.`);
      return;
    }

    await subscriptionService.subscribe(
      interaction.user.id,
      interaction.channelId,
      productId,
    );

    const embed = new EmbedBuilder()
      .setTitle("✅ Subscribed")
      .setDescription(`You will receive alerts for **${product.name}** from ${product.retailer.replace("_", " ")}.`)
      .setColor(0x00c851);

    await interaction.editReply({ embeds: [embed] });
  },
};
