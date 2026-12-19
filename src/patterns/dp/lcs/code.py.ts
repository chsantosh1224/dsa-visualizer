// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def longest_common_subsequence(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`

export const LINE = { def: 1, sizes: 2, init: 3, row: 4, check: 6, match: 7, skip: 9, ret: 10 } as const
