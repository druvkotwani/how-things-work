# How Git Works

An interactive, visual learning platform that teaches Git fundamentals through hands-on demonstrations. Learn Git's internals from the ground up - not just the commands, but how it actually works under the hood.

![Hero Section](screenshots/hero.png)

## What is this?

**How Git Works** is designed to help developers understand Git deeply through interactive visualizations. Instead of memorizing commands, you'll learn:

- How Git stores data (snapshots, not diffs)
- The three trees: Working Directory, Staging Area, and Repository
- What commits really are (SHA, tree, parent)
- What's inside the `.git` folder
- Why branches are just 41-byte pointers
- How merging strategies differ
- How to resolve conflicts confidently
- How remotes and collaboration work
- How to undo mistakes safely

## Screenshots

### Snapshots, Not Diffs
Learn how Git stores complete snapshots of your project at each commit, not just the differences.

![Snapshots Section](screenshots/snapshots.png)

### The Three Trees
Interactive demo showing how files move between Working Directory, Staging Area, and Repository.

![Three Trees Section](screenshots/three-trees.png)

### Merging Strategies
Visualize the difference between fast-forward, merge commit, and rebase.

![Merging Section](screenshots/merging.png)

### Handling Conflicts
Interactive conflict resolution with visual markers showing exactly what's happening.

![Conflicts Section](screenshots/conflicts.png)

## Topics Covered

| Section | Topic | What You'll Learn |
|---------|-------|-------------------|
| 01 | Snapshots | Git stores complete snapshots, not diffs |
| 02 | Three Trees | Working directory, staging area, repository |
| 03 | Commits | SHA hashes, tree objects, parent pointers |
| 04 | .git Internals | Objects, refs, HEAD, index |
| 05 | Branches | Why branches are just lightweight pointers |
| 06 | HEAD | Understanding where you are in the repo |
| 07 | Merging | Fast-forward, merge commit, rebase |
| 08 | Conflicts | Reading and resolving conflict markers |
| 09 | Remotes | Fetch, pull, push, tracking branches |
| 10 | Undoing | Reset modes, revert, reflog recovery |

## Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons

## Getting Started

```bash
# Clone the repository
git clone https://github.com/yourusername/how-git-works.git
cd how-git-works

# Install dependencies
bun install

# Run development server
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to start learning.

## Development

```bash
# Development
bun dev

# Build for production
bun build

# Start production server
bun start

# Lint
bun lint
```

## License

MIT
