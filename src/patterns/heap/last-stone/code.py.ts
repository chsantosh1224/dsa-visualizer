// Displayed to the user. tracer.ts mirrors this line by line; keep LINE in sync.
export const code = `def last_stone_weight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        y = -heapq.heappop(heap)
        x = -heapq.heappop(heap)
        if x != y:
            heapq.heappush(heap, -(y - x))
    return -heap[0] if heap else 0`

export const LINE = { def: 1, negate: 2, heapify: 3, loop: 4, popY: 5, popX: 6, check: 7, push: 8, ret: 9 } as const
