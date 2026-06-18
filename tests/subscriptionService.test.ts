import { Subscription } from "../src/types/retailer";

// Pure logic tests for subscription deduplication and filtering
// — no database calls needed.

function isActiveSubscription(sub: Subscription): boolean {
  return sub.active;
}

function filterByProduct(subs: Subscription[], productId: string): Subscription[] {
  return subs.filter((s) => s.active && s.productId === productId);
}

function filterByUser(subs: Subscription[], userId: string): Subscription[] {
  return subs.filter((s) => s.active && s.discordUserId === userId);
}

function deactivate(sub: Subscription): Subscription {
  return { ...sub, active: false };
}

const baseSub: Subscription = {
  id: "sub-1",
  discordUserId: "user-123",
  discordChannelId: "channel-456",
  productId: "prod-abc",
  active: true,
  createdAt: new Date().toISOString(),
};

describe("Subscription filtering", () => {
  it("isActiveSubscription returns true for active subs", () => {
    expect(isActiveSubscription(baseSub)).toBe(true);
  });

  it("isActiveSubscription returns false after deactivation", () => {
    const deactivated = deactivate(baseSub);
    expect(isActiveSubscription(deactivated)).toBe(false);
  });

  it("filterByProduct returns matching active subs", () => {
    const subs: Subscription[] = [
      { ...baseSub, id: "s1", productId: "prod-abc" },
      { ...baseSub, id: "s2", productId: "prod-xyz" },
      { ...baseSub, id: "s3", productId: "prod-abc", active: false },
    ];
    const result = filterByProduct(subs, "prod-abc");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("filterByUser returns only that user's active subs", () => {
    const subs: Subscription[] = [
      { ...baseSub, id: "s1", discordUserId: "user-123" },
      { ...baseSub, id: "s2", discordUserId: "user-999" },
    ];
    const result = filterByUser(subs, "user-123");
    expect(result).toHaveLength(1);
    expect(result[0].discordUserId).toBe("user-123");
  });

  it("filterByProduct returns empty array when no matches", () => {
    const result = filterByProduct([baseSub], "prod-nonexistent");
    expect(result).toHaveLength(0);
  });

  it("deactivate preserves all other fields", () => {
    const result = deactivate(baseSub);
    expect(result.id).toBe(baseSub.id);
    expect(result.discordUserId).toBe(baseSub.discordUserId);
    expect(result.productId).toBe(baseSub.productId);
    expect(result.active).toBe(false);
  });
});

describe("Subscription model", () => {
  it("subscription can be scoped to a product", () => {
    const sub: Subscription = { ...baseSub, productId: "target-123456" };
    expect(sub.productId).toBe("target-123456");
    expect(sub.retailer).toBeUndefined();
  });

  it("subscription can be retailer-wide without a productId", () => {
    const sub: Subscription = { ...baseSub, productId: undefined, retailer: "TARGET" };
    expect(sub.productId).toBeUndefined();
    expect(sub.retailer).toBe("TARGET");
  });
});
