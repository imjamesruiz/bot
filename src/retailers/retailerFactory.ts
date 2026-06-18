import { RetailerClient } from "../types/retailer";
import { RetailerName } from "../types/product";
import { targetClient } from "./targetClient";
import { walmartClient } from "./walmartClient";
import { pokemonCenterClient } from "./pokemonCenterClient";
import { gamestopClient } from "./gamestopClient";

const clients: Record<RetailerName, RetailerClient> = {
  TARGET: targetClient,
  WALMART: walmartClient,
  POKEMON_CENTER: pokemonCenterClient,
  GAMESTOP: gamestopClient,
};

export function getClient(retailer: RetailerName): RetailerClient {
  const client = clients[retailer];
  if (!client) throw new Error(`No client registered for retailer: ${retailer}`);
  return client;
}
