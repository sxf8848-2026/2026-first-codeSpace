import type { RewardClaimRecord } from "../types.ts";

export const ORGANIZED_CONTENT_REWARD_RULE_NAME = "整理一篇高质量的视频或者文章";

export function getVisibleOrganizedContents(claims: RewardClaimRecord[], query = ""): RewardClaimRecord[] {
  const keyword = query.trim().toLocaleLowerCase("zh-CN");
  return claims
    .filter((claim) => claim.period === "instant")
    .filter((claim) => !keyword || `${claim.content_title} ${claim.content}`.toLocaleLowerCase("zh-CN").includes(keyword))
    .slice()
    .sort((first, second) => second.claimed_at.localeCompare(first.claimed_at));
}

export function organizedContentTitle(claim: RewardClaimRecord): string {
  return claim.content_title || "未命名整理";
}
