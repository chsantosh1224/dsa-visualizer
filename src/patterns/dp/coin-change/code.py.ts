// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def coin_change(coins, amount):
    dp = [0] + [float('inf')] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != float('inf') else -1`

export const LINE = { def: 1, init: 2, loop: 3, coin: 4, check: 5, update: 6, ret: 7 } as const
