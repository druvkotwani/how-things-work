# How Git Works - Interactive Learning Site

## Overview
An interactive, visual learning site for Git & GitHub, inspired by [How Terminals Work](https://how-terminals-work.vercel.app/). Teaching Git concepts through hands-on demos and visualizations.

---

## Design System

### Theme (Dark, Terminal-inspired)
- **Background**: `#0a0a0a` / `#111111`
- **Primary accent**: Green `#22c55e` (headings, highlights)
- **Secondary accents**:
  - Orange `#f97316` (warnings/destructive)
  - Blue `#3b82f6` (links/info)
  - Yellow `#eab308` (staged/pending)
  - Red `#ef4444` (errors/conflicts)
- **Text**: `#e5e5e5` (body), white (headings)
- **Font**: Geist Mono for code/terminal

### Section Format
```
[Number] - [Title in Green]
[Description paragraph]
[Interactive Demo]
```

---

## Sections (Build Order)

### Section 00 - How Git Works (Intro)
- [ ] Hero with title and tagline
- [ ] Brief overview of what we'll learn
- [ ] Scroll indicator

### Section 01 - Snapshots, Not Diffs
- [ ] Explain Git stores complete snapshots
- [ ] Interactive: Side-by-side "diff vs snapshot" visualization
- [ ] Click through commits to see full snapshots

### Section 02 - The Three Trees
- [ ] Working Directory → Staging Area → Repository
- [ ] Interactive: Drag/click files between the three areas
- [ ] Live `git status` output updates

### Section 03 - Anatomy of a Commit
- [ ] SHA hash, parent pointer, tree, author, message
- [ ] Interactive: Expandable commit box showing internals
- [ ] Show how SHA is calculated

### Section 04 - Inside .git
- [ ] The object database: blobs, trees, commits
- [ ] Interactive: Clickable .git folder explorer
- [ ] Visual: blob → tree → commit relationship

### Section 05 - Branches Are Just Pointers
- [ ] A branch is a 41-byte file with a SHA
- [ ] Interactive: Commit graph with movable branch labels
- [ ] Create/delete branches, see the file content

### Section 06 - HEAD: Where You Are
- [ ] HEAD points to current branch (or commit)
- [ ] Interactive: Checkout branches, watch HEAD move
- [ ] Demonstrate detached HEAD state

### Section 07 - Merging Strategies
- [ ] Fast-forward, merge commit, rebase
- [ ] Interactive: Three-tab demo with animations
- [ ] Same starting state, different outcomes

### Section 08 - Handling Conflicts
- [ ] What happens when Git can't auto-merge
- [ ] Interactive: Conflict resolution editor
- [ ] Show conflict markers, resolve manually

### Section 09 - Remotes & Collaboration
- [ ] origin, fetch, pull, push, tracking branches
- [ ] Interactive: Two repos (local & remote) with sync buttons
- [ ] Animate commits flowing between repos

### Section 10 - Undoing Things
- [ ] reset --soft/--mixed/--hard, revert, reflog
- [ ] Interactive: Visual showing where changes go
- [ ] Reflog demo: "nothing is truly lost"

---

## Project Structure

```
how-git-works/
├── app/
│   ├── globals.css          # Dark theme, CSS variables
│   ├── layout.tsx           # Root layout with fonts
│   └── page.tsx             # Main page with all sections
├── components/
│   ├── ui/                  # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Tabs.tsx
│   │   ├── Terminal.tsx
│   │   └── CodeBlock.tsx
│   ├── sections/            # Each numbered section
│   │   ├── Section00Intro.tsx
│   │   ├── Section01Snapshots.tsx
│   │   ├── Section02ThreeTrees.tsx
│   │   ├── Section03Commit.tsx
│   │   ├── Section04GitInternals.tsx
│   │   ├── Section05Branches.tsx
│   │   ├── Section06Head.tsx
│   │   ├── Section07Merging.tsx
│   │   ├── Section08Conflicts.tsx
│   │   ├── Section09Remotes.tsx
│   │   └── Section10Undoing.tsx
│   ├── interactive/         # Complex interactive demos
│   │   ├── CommitGraph.tsx
│   │   ├── FileTree.tsx
│   │   ├── ThreeTreesDemo.tsx
│   │   ├── MergeVisualizer.tsx
│   │   ├── ConflictEditor.tsx
│   │   └── RemoteSync.tsx
│   └── layout/
│       ├── Section.tsx      # Section wrapper
│       └── SectionDivider.tsx
├── lib/
│   ├── git-simulation.ts    # Git state simulation
│   └── utils.ts
├── hooks/
│   └── useGitState.ts
└── types/
    └── git.ts
```

---

## Dependencies

```bash
bun add framer-motion lucide-react
```

---

## Build Process

**Approach**: Build one section at a time, get approval, then proceed.

### Currently Building: Section 00 (Intro)

**Tasks:**
1. Set up dark theme in globals.css
2. Create Section wrapper component
3. Create Terminal UI component
4. Build intro section with hero and overview

---

## Verification

After each section:
1. Run `bun dev`
2. Check section renders correctly
3. Test interactive elements
4. Verify mobile responsiveness
5. Get approval → move to next section
