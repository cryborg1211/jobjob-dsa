// ┌──────────────────────────────────────────────────────────────────┐
// │  MaxHeap.js — Max-Heap (Priority Queue) from scratch             │
// │                                                                  │
// │  Binary heap stored in a flat array. Each node holds an entry    │
// │  { candidate, score, salaryNumeric, id } sorted by:             │
// │    1. score        (higher is better — primary key)              │
// │    2. salaryNumeric (lower is better — tie-breaker)              │
// │    3. id           (lower is better — final tie-breaker)         │
// │                                                                  │
// │  Array layout (complete binary tree):                            │
// │    parent(i)     = ⌊(i-1)/2⌋                                    │
// │    leftChild(i)  = 2i + 1                                       │
// │    rightChild(i) = 2i + 2                                       │
// │                                                                  │
// │  TIME COMPLEXITIES:                                               │
// │    insert()      — O(log n)  push + bubbleUp                    │
// │    extractMax()  — O(log n)  swap root/last + sinkDown          │
// │    peek()        — O(1)      read heap[0]                       │
// │    size/isEmpty  — O(1)                                          │
// │                                                                  │
// │  WHY O(log n)?                                                    │
// │  A complete binary tree with n nodes has height h = ⌊log₂ n⌋.   │
// │  Both bubbleUp and sinkDown traverse at most h levels, doing    │
// │  O(1) work per level (one comparison + one swap).               │
// │  Total work = O(h) = O(log n).                                   │
// └──────────────────────────────────────────────────────────────────┘

export class MaxHeap {
  constructor() {
    this.heap = [];  // heap[0] = max element (highest score)
  }

  // ── Index helpers — O(1) ──
  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i)   { return 2 * i + 1; }
  _right(i)  { return 2 * i + 2; }
  _swap(i, j) { [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]]; }

  /**
   * Compare two entries by priority.
   * Returns true if entry `a` has HIGHER priority than `b`.
   *
   * Priority rules (multi-key comparison):
   *   1. Higher matchScore wins
   *   2. If scores equal → lower salary wins (cheaper candidate preferred)
   *   3. If still tied  → lower id wins (first-come-first-served)
   */
  _higherPriority(a, b) {
    if (a.score !== b.score) return a.score > b.score;
    if (a.salaryNumeric !== b.salaryNumeric) return a.salaryNumeric < b.salaryNumeric;
    return a.id < b.id;
  }

  // ── INSERT — O(log n) ──────────────────────────────────────────
  //
  // Step 1: Append new entry at end of array (rightmost leaf). O(1)
  // Step 2: bubbleUp — the new node may be larger than its parent,
  //         violating the max-heap property. Fix by swapping upward
  //         along the path to root.
  //         Max swaps = tree height = ⌊log₂ n⌋ → O(log n).
  //
  insert(entry) {
    this.heap.push(entry);
    this._bubbleUp(this.heap.length - 1);
  }

  // ── BUBBLE UP — O(log n) ───────────────────────────────────────
  //
  // Starting from index i, compare with parent. If child has higher
  // priority, swap and move up. Repeat until:
  //   - parent has higher or equal priority (heap property OK), or
  //   - we reach the root (index 0).
  //
  // Each iteration moves up one level → at most ⌊log₂ n⌋ iterations.
  //
  _bubbleUp(i) {
    while (i > 0) {
      const parentIdx = this._parent(i);
      // Stop if parent already has higher priority
      if (!this._higherPriority(this.heap[i], this.heap[parentIdx])) break;
      this._swap(i, parentIdx);  // O(1) swap
      i = parentIdx;              // climb one level
    }
  }

  // ── EXTRACT MAX — O(log n) ─────────────────────────────────────
  //
  // Step 1: Save root (max priority element).                  O(1)
  // Step 2: Move last leaf to root position.                   O(1)
  // Step 3: sinkDown from root to restore max-heap property.   O(log n)
  //
  // Returns the entry with the highest matchScore (best candidate).
  //
  extractMax() {
    if (this.isEmpty()) return null;
    const max = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return max;
  }

  // ── SINK DOWN (Heapify) — O(log n) ────────────────────────────
  //
  // Starting from index i, compare with BOTH children. Swap with
  // the child that has HIGHER priority (this ensures the heap
  // property is maintained for both subtrees). Repeat until:
  //   - node has higher priority than both children, or
  //   - node is a leaf (no children).
  //
  // Each iteration moves down one level → at most ⌊log₂ n⌋ iterations.
  //
  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let best = i;
      const left = this._left(i);
      const right = this._right(i);

      if (left < n && this._higherPriority(this.heap[left], this.heap[best])) {
        best = left;
      }
      if (right < n && this._higherPriority(this.heap[right], this.heap[best])) {
        best = right;
      }
      // If current node already has highest priority among trio, stop
      if (best === i) break;

      this._swap(i, best);  // O(1) swap
      i = best;              // descend one level
    }
  }

  // ── PEEK — O(1) — View max without removing ────────────────────
  peek() {
    return this.isEmpty() ? null : this.heap[0];
  }

  isEmpty() { return this.heap.length === 0; }
  size()    { return this.heap.length; }

  // Debug helper: return all entries sorted by priority (for console)
  toSortedArray() {
    return [...this.heap].sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      if (a.salaryNumeric !== b.salaryNumeric) return a.salaryNumeric - b.salaryNumeric;
      return a.id - b.id;
    });
  }
}
