// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def find_kth_largest(nums, k):
    if not 1 <= k <= len(nums):
        return None
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`

export const LINE = { def: 1, guard: 2, none: 3, init: 4, loop: 5, push: 6, check: 7, pop: 8, ret: 9 } as const
