# ADR-003 — MMKV Pinned to v2.12.2

**Date:** 2025-07-01  **Status:** Accepted

## Decision
MMKV v2.12.2 over AsyncStorage. JSI-based — synchronous reads mean bookmarks are available on cold start with no loading flicker. Pinned to v2 because v3+ raises minimum iOS to 16.0, conflicting with the iOS 14+ requirement. v2.12.2 is the latest stable v2 release and fully JSI-based — the core advantage over AsyncStorage is identical between v2 and v3.

## When to revisit: raise iOS minimum to 16+ and migrate to MMKV v3+.
