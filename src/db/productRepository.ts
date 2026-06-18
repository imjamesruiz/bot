import { getCollection } from "./mongoClient";
import { Product, RetailerName } from "../types/product";

const COL = "products";
const NO_ID = { projection: { _id: 0 } };

export async function getAllActiveProducts(): Promise<Product[]> {
  const col = await getCollection(COL);
  return col.find({ active: true }, NO_ID).toArray() as unknown as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const col = await getCollection(COL);
  return col.findOne({ id }, NO_ID) as unknown as Product | null;
}

export async function getProductsByRetailer(retailer: RetailerName): Promise<Product[]> {
  const col = await getCollection(COL);
  return col.find({ retailer, active: true }, NO_ID).toArray() as unknown as Product[];
}

export async function createProduct(product: Product): Promise<Product> {
  const col = await getCollection(COL);
  await col.insertOne({ ...product });
  return product;
}

export async function upsertProduct(product: Product): Promise<Product> {
  const col = await getCollection(COL);
  await col.replaceOne({ id: product.id }, { ...product }, { upsert: true });
  return product;
}

export async function deactivateProduct(id: string, _retailer: RetailerName): Promise<void> {
  const col = await getCollection(COL);
  await col.updateOne({ id }, { $set: { active: false, updatedAt: new Date().toISOString() } });
}
