/**
 * Seed test products into Cosmos DB.
 * Usage: npm run seed
 *
 * Adjust the products array below with real TCINs/handles from the retailers.
 */
import { CosmosClient } from "@azure/cosmos";
import dotenv from "dotenv";
dotenv.config();

const client = new CosmosClient({
  endpoint: process.env.COSMOS_DB_ENDPOINT!,
  key: process.env.COSMOS_DB_KEY!,
});

const DB = process.env.COSMOS_DB_DATABASE_NAME ?? "inventory-monitor";

const products = [
  {
    id: "target-82870888",
    retailer: "TARGET",
    retailerProductId: "82870888",
    name: "Pokémon TCG Scarlet & Violet Booster Bundle",
    url: "https://www.target.com/p/-/A-82870888",
    imageUrl: "",
    category: "pokemon-tcg",
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "target-88966539",
    retailer: "TARGET",
    retailerProductId: "88966539",
    name: "Pokémon TCG Scarlet & Violet 151 Ultra Premium Collection",
    url: "https://www.target.com/p/-/A-88966539",
    imageUrl: "",
    category: "pokemon-tcg",
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "pokemon-center-scarlet-violet-booster-bundle",
    retailer: "POKEMON_CENTER",
    // The handle is the slug in the product URL on pokemoncenter.com
    retailerProductId: "scarlet-violet-booster-bundle",
    name: "Scarlet & Violet Booster Bundle",
    url: "https://www.pokemoncenter.com/product/scarlet-violet-booster-bundle",
    imageUrl: "",
    category: "pokemon-tcg",
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

async function seed() {
  const { database } = await client.databases.createIfNotExists({ id: DB });
  const { container } = await database.containers.createIfNotExists({
    id: "products",
    partitionKey: { paths: ["/retailer"] },
  });

  for (const product of products) {
    await container.items.upsert(product);
    console.log(`✅ Seeded: ${product.name}`);
  }

  console.log(`\nDone — ${products.length} products seeded into "${DB}"`);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
