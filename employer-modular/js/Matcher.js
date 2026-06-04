// ┌──────────────────────────────────────────────────────────────────┐
// │  Matcher.js — Business Logic / Controller                        │
// │                                                                  │
// │  Owns the matching engine: scoring, heap management, history.    │
// │  No DOM access — pure data logic.                                │
// │                                                                  │
// │  Scoring uses a Set for O(1) per-skill membership checks:       │
// │    Build Set from required skills    — O(r)                     │
// │    Check each candidate skill        — O(c)                     │
// │    Total per candidate               — O(r + c)                 │
// └──────────────────────────────────────────────────────────────────┘

import { MaxHeap } from './MaxHeap.js';
import { CANDIDATES } from './MockData.js';

export class MatcherEngine {
  constructor() {
    this.heap = new MaxHeap();
    this.requiredSkills = [];
    this.requiredSet = new Set();   // Set for O(1) lookups

    // History arrays — push O(1)
    this.shortlisted = [];
    this.rejected = [];
    this.matched = [];
  }

  // ── SCORING — O(r + c) ────────────────────────────────────────
  //
  // Uses a Set built from required skills for O(1) membership test.
  //
  // Algorithm:
  //   1. requiredSet already built at init time          — O(r)
  //   2. For each candidate skill, check Set.has()       — O(c) × O(1) = O(c)
  //   3. Score = (matched / totalRequired) × 100         — O(1)
  //
  // Returns { score, matched, total, matchedSkills }
  //
  calculateScore(candidateSkills) {
    let matched = 0;
    const matchedSkills = [];

    for (const skill of candidateSkills) {
      // Set.has() is O(1) average — hash-based lookup
      if (this.requiredSet.has(skill.toLowerCase())) {
        matched++;
        matchedSkills.push(skill);
      }
    }

    const score = this.requiredSkills.length > 0
      ? Math.round((matched / this.requiredSkills.length) * 100)
      : 0;

    return { score, matched, total: this.requiredSkills.length, matchedSkills };
  }

  // ── BUILD HEAP — O(n log n) ────────────────────────────────────
  //
  // Scores every candidate and inserts into MaxHeap.
  // n inserts × O(log n) each = O(n log n).
  // After build, peek() returns best candidate in O(1).
  //
  initialize(requiredSkills) {
    this.requiredSkills = [...requiredSkills];
    this.requiredSet = new Set(requiredSkills.map(s => s.toLowerCase()));
    this.heap = new MaxHeap();
    this.shortlisted = [];
    this.rejected = [];
    this.matched = [];

    console.log(`\n[MatcherEngine] Required: [${this.requiredSkills.join(', ')}]`);
    console.log('─'.repeat(60));

    for (const candidate of CANDIDATES) {
      const { score } = this.calculateScore(candidate.skills);

      // Insert into MaxHeap with composite key for tie-breaking
      this.heap.insert({
        candidate,
        score,
        salaryNumeric: candidate.salaryNumeric,
        id: candidate.id
      });

      console.log(
        `  insert("${candidate.name}") → ${score}%  [heap: ${this.heap.size()}]`
      );
    }

    const top = this.heap.peek();
    console.log('─'.repeat(60));
    console.log(`[Heap Built] ${this.heap.size()} candidates`);
    if (top) {
      console.log(`[Top] "${top.candidate.name}" — ${top.score}%`);
    }
    console.log(
      '[Order]',
      this.heap.toSortedArray().map(e => `${e.score}%: ${e.candidate.name}`)
    );
  }

  // ── PEEK — O(1) ───────────────────────────────────────────────
  peekNext() {
    return this.heap.peek();
  }

  // ── EXTRACT — O(log n) ────────────────────────────────────────
  // Returns { candidate, score } or null if empty.
  extractNext() {
    return this.heap.extractMax();
  }

  // ── RECORD DECISIONS — O(1) each ──────────────────────────────
  recordShortlist(entry) { this.shortlisted.push(entry); }
  recordReject(entry)    { this.rejected.push(entry); }
  recordMatch(entry)     { this.matched.push(entry); }

  // ── STATS ─────────────────────────────────────────────────────
  get remaining()       { return this.heap.size(); }
  get stats() {
    return {
      remaining: this.heap.size(),
      shortlisted: this.shortlisted.length,
      rejected: this.rejected.length,
      matched: this.matched.length
    };
  }
}
