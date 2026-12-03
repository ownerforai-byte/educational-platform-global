export type FeatureTier = "visitor" | "member" | "plus" | "pro" | "owner";

export interface FeatureFlag {
  id: string;
  name: string;
  enabled: boolean;
  description: string;
  tierAccess: FeatureTier;
  version: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  metadata?: Record<string, unknown>;
}

export const TIER_HIERARCHY: Record<FeatureTier, number> = {
  visitor: 0,
  member: 1,
  plus: 2,
  pro: 3,
  owner: 4,
};

export function canAccessFeature(userTier: FeatureTier, requiredTier: FeatureTier): boolean {
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}
