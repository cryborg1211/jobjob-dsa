# JobJob — Tinder for Jobs

> A two-sided job matching application inspired by Tinder's swipe mechanism.  
> Built with **HTML**, **Tailwind CSS (CDN)**, and **Vanilla JavaScript** for a university DSA final project demo.

---

## Table of Contents

1. [Project Overview](#project-overview)  
2. [File Structure](#file-structure)  
3. [How to Run](#how-to-run)  
4. [Application Flow](#application-flow)  
5. [Data Structures & Algorithms](#data-structures--algorithms)  
6. [Tech Stack](#tech-stack)

---

## Project Overview

JobJob is a **two-portal** job matching system:

| Portal | Who uses it | What they swipe |
|--------|------------|----------------|
| **Applicant** (`index.html`) | Job seekers | Job cards |
| **Employer** (`employer-modular/`) | HR / Recruiters | Candidate cards |

Both portals share the same core DSA engine: a **Max-Heap Priority Queue** that ranks cards by a **skill-match score**, ensuring the best match always appears first.

A **mutual match** occurs when both sides swipe right on each other — just like Tinder.

---

## File Structure

```
jobjob-dsa/
├── index.html                      # Applicant Portal (single-file)
├── README.md                       # This file
├── start.bat                       # Double-click to start local server
│
└── employer-modular/               # Employer/HR Portal
    ├── index.html                  # UI + inline JS (works without server)
    └── js/                         # ES6 Modules (for code review/grading)
        ├── MockData.js             # Data layer — candidates, employers
        ├── MaxHeap.js              # DSA core — Max-Heap from scratch
        ├── Matcher.js              # Business logic — scoring, heap mgmt
        └── app.js                  # DOM controller — events, rendering
```

### Separation of Concerns (Employer Portal)

| File | Responsibility | Touches DOM? |
|------|---------------|:---:|
| `MockData.js` | Mock database — candidate/employer data | No |
| `MaxHeap.js` | Pure DSA — heap insert/extract/peek | No |
| `Matcher.js` | Business logic — scoring engine, history tracking | No |
| `app.js` | UI controller — events, card rendering, navigation | Yes |

---

## How to Run

### Option 1: Direct Open (Simplest)

Just double-click the HTML files in your browser:

- **Applicant Portal:** Open `index.html`
- **Employer Portal:** Open `employer-modular/index.html`

> Both files contain inline JavaScript and work without any server.

### Option 2: Local Server (Recommended for ES6 Modules)

If you want the ES6 module files (`js/*.js`) to load properly:

```bash
# Navigate to project folder
cd C:\Users\caokh\Desktop\jobjob-dsa

# Start local server (requires Node.js)
npx serve . -l 3000

# Then open in browser:
#   Applicant:  http://localhost:3000/
#   Employer:   http://localhost:3000/employer-modular/
```

Or just **double-click `start.bat`** — it runs the server automatically.

### Requirements

- Any modern browser (Chrome, Firefox, Edge, Safari)
- Node.js (only needed for Option 2 — local server)
- No build step, no compilation, no npm install

---

## Application Flow

### Applicant Portal (index.html)

```
Screen 1: LOGIN
    "Chao mung ban tro lai!"
    Input: Email + Password
    Button: "Dang nhap"
        │
        ▼
Screen 2: PROFILE INPUT
    "Hoan thien ho so cua ban"
    Progress bar: "Buoc 1/3: Thong tin co ban"
    Fields: Name, DOB, Address, Gender, Desired Role
    Skill tags: [React] [UI/UX Design] [TypeScript] + add/remove
    Button: "Tiep tuc"
        │
        ▼  ← MaxHeap built here (scores jobs by user skill match)
        │
Screen 3: MATCHING (Swipe Interface)
    Card shows highest-scored job from Max-Heap
    Score badge: "50%" (green/amber/gray)
    Matching skills highlighted green with checkmarks
    [X Reject]  [★ Save]  [♥ Apply]
        │                       │
        │ swipe left             │ swipe right
        │ → dislikedJobs[]       │ → likedJobs[]
        │ → extractMax() O(log n)│ → check isHrInterested
        │ → render next card     │
        │                       │
        │               ┌──────┴───────┐
        │               │              │
        │          HR interested?   Not interested
        │              YES              │
        │               │          next card
        │               ▼
        │      Screen 4: MATCH SUCCESS
        │          "TUYET VOI! IT'S A MATCH!"
        │          Dynamic: company name + job title
        │          [Gui tin nhan cho HR ngay]
        │          [Quay lai quet tiep] → back to Screen 3
        │
        ▼
    Queue empty → "Het viec roi!" empty state
```

### Employer Portal (employer-modular/)

```
Screen 1: EMPLOYER LOGIN
    "Cong Nha Tuyen Dung JobJob"
    Input: Business email + Password
    Button: "Dang nhap"
        │
        ▼
Screen 2: JOB CREATION
    "Tao chien dich tuyen dung"
    Fields: Job title, Salary, Location
    Required skill tags: [Python] [Machine Learning] [SQL] [TensorFlow]
    Button: "Bat dau duyet ung vien"
        │
        ▼  ← MaxHeap built here (scores candidates by skill match)
        │
Screen 3: CANDIDATE SWIPE
    Card shows highest-scored candidate from Max-Heap
    Score badge + skill match count ("4/4 ky nang phu hop")
    Matching skills highlighted green, unmatched gray
    "Da quan tam vi tri nay" badge if candidate already liked
    [X Reject]  [Bookmark]  [✓ Shortlist]
        │                        │
        │ swipe left              │ swipe right
        │ → rejected[]            │ → shortlisted[]
        │ → extractMax() O(log n) │ → check alreadyLikedJob
        │ → render next card      │
        │                        │
        │               ┌───────┴────────┐
        │               │               │
        │        Candidate liked?    Not liked
        │              YES               │
        │               │           next card
        │               ▼
        │      Screen 4: MATCH SUCCESS
        │          "TUYET VOI! IT'S A MATCH!"
        │          Dynamic: candidate name + job title
        │          [Nhan tin cho ung vien ngay]
        │          [Tiep tuc duyet ho so] → back to Screen 3
        │
        ▼
    Heap empty → "Da duyet het!" empty state
```

### Mutual Match Logic

```
Applicant swipes RIGHT on Job  →  likedJobs[]
                                       +
Employer swipes RIGHT on Candidate  →  shortlisted[]
                                       =
If BOTH sides liked  →  IT'S A MATCH!

(Simulated via isHrInterested / alreadyLikedJob boolean flags)
```

---

## Data Structures & Algorithms

### 1. Max-Heap (Priority Queue) — Core DSA

The Max-Heap is the central data structure. It ensures the **best-matching card always surfaces first**.

**Implementation:** Array-based binary heap, built from scratch (no library).

```
Array index relationships (complete binary tree):
    parent(i)     = floor((i - 1) / 2)
    leftChild(i)  = 2i + 1
    rightChild(i) = 2i + 2

Heap property: parent.score >= child.score (max at root)
```

**Operations and Complexity:**

| Operation | Time | Description |
|-----------|------|-------------|
| `insert(entry)` | **O(log n)** | Append to end + bubbleUp |
| `extractMax()` | **O(log n)** | Swap root/last + sinkDown |
| `peek()` | **O(1)** | Read root (best match) |
| `size()` / `isEmpty()` | **O(1)** | Read array length |
| Build heap (n inserts) | **O(n log n)** | Called once at init |

**Why O(log n)?**  
A complete binary tree with n nodes has height h = floor(log2(n)).  
Both `bubbleUp` and `sinkDown` traverse at most h levels, doing O(1) work per level (one comparison + one swap).  
Total work = O(h) = **O(log n)**.

**Tie-Breaker Logic (Employer Portal):**  
When two candidates have the same matchScore:
1. Lower salary wins (cost-effective hire)
2. If still tied, lower ID wins (first-come-first-served)

### 2. Hash Map — O(1) Lookups

JavaScript Objects used as hash maps for instant profile resolution.

```javascript
// O(1) average — hash-based key lookup
const company = companyProfilesMap[job.companyId];
const employer = EMPLOYERS["emp_001"];
```

| Map | Key | Value | Used For |
|-----|-----|-------|----------|
| `userProfilesMap` | userId | Profile object | Applicant auth + data |
| `companyProfilesMap` | companyId | Company object | Card rendering |
| `EMPLOYERS` | employerId | Employer object | HR auth + match screen |

### 3. Set — O(1) Skill Matching

JavaScript Set used for constant-time skill membership checks in the scoring function.

```javascript
// Build Set from required skills — O(r)
const reqSet = new Set(requiredSkills.map(s => s.toLowerCase()));

// Check each candidate skill — O(1) per check
for (const skill of candidateSkills) {
    if (reqSet.has(skill.toLowerCase())) {  // O(1) average
        matched++;
    }
}
// Total scoring: O(r + c) where r = required, c = candidate skills
```

### 4. Arrays — O(1) History Tracking

Standard arrays track swipe decisions with O(1) push operations.

```
likedJobs[]      / shortlisted[]   — swipe right history
dislikedJobs[]   / rejected[]      — swipe left history
matchedJobs[]    / matched[]       — mutual matches
```

### Complexity Summary

| Operation | Structure | Time |
|-----------|-----------|------|
| Show best card | MaxHeap.peek() | O(1) |
| Swipe (get next) | MaxHeap.extractMax() | O(log n) |
| Score a candidate | Set.has() per skill | O(r + c) |
| Lookup profile | HashMap (Object) | O(1) |
| Record decision | Array.push() | O(1) |
| Build card deck | n x heap.insert() | O(n log n) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | Tailwind CSS (CDN) |
| Logic | Vanilla JavaScript (ES6) |
| Module System | ES6 Modules (employer portal) |
| Server | npx serve (optional, for module loading) |
| Build Step | None — zero configuration |

---

> Built for DSA Final Project Demo — University 2026
