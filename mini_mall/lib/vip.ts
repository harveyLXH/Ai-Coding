export function getDiscount(vipLevel: number): number {
  const discounts: Record<number, number> = { 0: 1.0, 1: 0.98, 2: 0.95, 3: 0.9 }
  return discounts[vipLevel] || 1.0
}

export function calculateVipLevel(totalSpent: number): number {
  if (totalSpent >= 800000) return 3
  if (totalSpent >= 80000) return 2
  if (totalSpent >= 8000) return 1
  return 0
}

export function getNextVipThreshold(currentLevel: number): number | null {
  const thresholds: Record<number, number> = { 0: 8000, 1: 80000, 2: 800000 }
  return thresholds[currentLevel] ?? null
}

export function calculateUpgradeProgress(totalSpent: number, currentLevel: number): number {
  const nextThreshold = getNextVipThreshold(currentLevel)
  if (!nextThreshold) return 100
  const prevThreshold = currentLevel === 0 ? 0 : getNextVipThreshold(currentLevel - 1) || 0
  return Math.min(100, ((totalSpent - prevThreshold) / (nextThreshold - prevThreshold)) * 100)
}

export function getVipLevelName(level: number): string {
  const names: Record<number, string> = { 0: '普通会员', 1: '心悦1', 2: '心悦2', 3: '心悦3' }
  return names[level] || '普通会员'
}
