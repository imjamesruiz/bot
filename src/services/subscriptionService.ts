import * as subscriptionRepo from "../db/subscriptionRepository";
import { Subscription } from "../types/retailer";

export const subscriptionService = {
  subscribe(
    discordUserId: string,
    discordChannelId: string,
    productId?: string,
  ): Promise<Subscription> {
    return subscriptionRepo.createSubscription(discordUserId, discordChannelId, productId);
  },

  unsubscribe(discordUserId: string, productId: string): Promise<boolean> {
    return subscriptionRepo.deleteSubscription(discordUserId, productId);
  },

  getUserSubscriptions(discordUserId: string): Promise<Subscription[]> {
    return subscriptionRepo.getUserSubscriptions(discordUserId);
  },

  getSubscriptionsForProduct(productId: string): Promise<Subscription[]> {
    return subscriptionRepo.getSubscriptionsByProduct(productId);
  },
};
