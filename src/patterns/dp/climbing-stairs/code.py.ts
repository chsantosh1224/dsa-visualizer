// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def climb_stairs(n):
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        dp[i] = dp[i - 1]
        if i >= 2:
            dp[i] += dp[i - 2]
    return dp[n]`

export const LINE = { def: 1, init: 2, base: 3, loop: 4, one: 5, check: 6, two: 7, ret: 8 } as const
