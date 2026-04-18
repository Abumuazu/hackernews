# ADR-002 — Zustand + React Query (not Redux Toolkit)

**Date:** 2025-07-01  **Status:** Accepted

## Decision
React Query for server state (fetching, caching, retries, background refresh). Zustand for client state (sortBy, scrollOffset, searchQuery, bookmark persistence). RTK rejected: its normalised cache and middleware pipeline earn their cost at 15+ screens with complex cross-slice interactions — not here.

## What would change this: normalised entity cache needed across 8+ screens, 5+ engineers, or complex undo/redo.
