import {
  getMaxChildrenForTier,
  getMembershipTier,
  type MembershipProfile,
} from "@/lib/membership";

/** Free = 1, Basic Pro = 1/3, Full Membership / Family Pack = 6 */
export function getChildLimit(profile: MembershipProfile): number {
  return getMaxChildrenForTier(profile);
}

export function getTierLabel(profile: MembershipProfile): string {
  const tier = getMembershipTier(profile);
  if (tier === "full_member") return "Full Membership (6 profiles)";
  if (tier === "basic_pro") return "Basic Pro (1 profile)";
  return "Free (1 profile)";
}
