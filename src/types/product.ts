export type RetailerName = "TARGET" | "WALMART" | "POKEMON_CENTER" | "GAMESTOP";

export interface Product {
  id: string;
  retailer: RetailerName;
  retailerProductId: string;
  name: string;
  url: string;
  imageUrl?: string;
  category: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
