# HackerNews Feed — AutomatedPros Technical Assessment

Before anything else — the app runs on both iOS 14+ and Android API 30+, which
drove several of the library and version decisions below. I want to be upfront
about those choices rather than bury them, because they are intentional and worth
discussing in the interview.

---

## Running the app

### iOS

```bash
yarn install
cd ios && bundle install && bundle exec pod install && cd ..
yarn ios
```

### Android

```bash
yarn install
yarn android
```

### Other useful commands

```bash
yarn test          # run Jest tests
yarn lint          # ESLint — zero-warnings policy enforced
yarn tsc           # TypeScript check, no emit
```

Requirements: Node ≥ 18, Yarn 3, Xcode 15+ for iOS, Android Studio with an
API 30+ emulator for Android.

---

## Tech stack at a glance

| Concern | Library | Version |
|---|---|---|
| Framework | React Native CLI (no Expo) | 0.75.5 |
| Language | TypeScript | 5 (`strict: true`) |
| Navigation | React Navigation native stack + bottom tabs | v6 |
| Server state | TanStack React Query | v5 |
| Client state | Zustand | v5 |
| Persistent storage | react-native-mmkv | 2.12.2 (pinned) |
| Network detection | @react-native-community/netinfo | ^11.3.2 |
| Testing | Jest + React Native Testing Library | latest |
| Commit hygiene | Husky v9, commitlint, lint-staged | — |

Every library in that table was chosen deliberately. The next section explains why,
especially where the iOS 14 / Android API 30 targets forced my hand.

---

## Why these libraries — and the constraints behind the choices

**React Native 0.75.5, not the latest.**
This is the most important version decision and I want to be direct about it.
RN 0.76 and above hardcode `min_ios_version_supported = '15.1'` inside the CLI
build helpers — trying to target iOS 14 with those versions simply fails at pod
install. 0.75.5 is the most recent version that genuinely supports iOS 14+.
The New Architecture (`newArchEnabled`) is disabled for the same reason — Fabric
and the new renderer also pull iOS 15.1 as their floor in the pod spec. None of
this is a workaround; it is the correct configuration for the stated platform target.

**MMKV v2.12.2, pinned — not v3.**
I reached for MMKV over AsyncStorage because it is JSI-based and synchronous.
Bookmarks are available the instant the JS thread initialises — no async waterfall,
no loading flicker on cold start. MMKV v3 looks appealing but it raises the iOS
minimum to 16.0, which would break the iOS 14 requirement. v2.12.2 is the last
stable v2 release and delivers exactly the same JSI advantage, so pinning to it
is the right call for this target. Full write-up in
[ADR-003](docs/adr/ADR-003-mmkv-v2-pin.md).

**Zustand for client state, React Query for server state.**
These two have non-overlapping jobs. React Query owns everything to do with the
network: fetching, caching, background refresh, deduplication, retries. Zustand
owns everything that is not the network: sort preference, search query, scroll
offset, theme preference, bookmark persistence. I evaluated Redux Toolkit and
decided against it — RTK's normalised cache and middleware pipeline are the right
call on a 15+ screen app with 5+ engineers, but they are overhead here with two
feature slices and no cross-slice state interactions. Full reasoning in
[ADR-002](docs/adr/ADR-002-state-management-zustand-react-query.md).

**React Navigation v6.**
Required by the spec. Native stack for performance, bottom tabs for the Feed /
Bookmarks split. Fully typed param lists throughout — no `any` in navigation props.

**@react-native-community/netinfo.**
The standard library for network state in React Native. Supports iOS 14+ and
Android API 30+ without any native configuration beyond the standard permissions.
Used to drive the offline banner and persist last-known connectivity to Zustand
so the banner appears correctly even on cold start before the first native network
event fires.

---

## Structure

```
src/
├── app/                   # Root component, providers (QueryClient, SafeArea, etc.)
├── features/
│   ├── articles/          # Everything feed-related: API, store, hooks, components, screens
│   └── bookmarks/         # Bookmarks tab, swipeable card, store
├── navigation/            # Tab + stack navigators, fully typed params
└── shared/
    ├── components/        # ErrorBoundary, OfflineBanner, skeleton loaders, etc.
    ├── hooks/             # useAppTheme, useDebounce, useNetworkStatus
    ├── lib/               # logger factory, formatters, MMKV storage adapter
    ├── store/             # themeStore (dark-mode preference, persisted)
    └── theme/             # Light + dark color tokens
```

I went with vertical feature slices rather than strict Feature-Sliced Design.
Each feature owns its API layer, store, hooks, components, and screens. Features
never import from each other — both pull from `shared/` only. The rule is simple
and enforceable with ESLint as the app grows. A new engineer can find any code in
under 30 seconds by feature name. The `pages`, `widgets`, and `entities` layers
from strict FSD are absent — they add ceremony that does not pay off at this scale,
and React Native navigation does not map naturally to URL-addressable pages anyway.
Full write-up in [ADR-001](docs/adr/ADR-001-pragmatic-feature-architecture.md).

The three ADRs in `docs/adr/` document the decisions I considered most likely to
come up in the interview. They are short and worth a read before we talk.

---

## Performance choices worth noting

A few things I added that go beyond the spec but reflect how I actually build:

- `keyExtractor` and `getItemLayout` on the FlatList`getItemLayout` in
  particular eliminates native measure calls on every item, which is the single
  highest-leverage change for scroll performance on a list with fixed-height rows.
- `renderItem` and handlers wrapped in `useCallback`, row component memoised
  without both together `React.memo` achieves nothing because the prop reference
  changes on every parent render.
- `removeClippedSubviews` enabled reduces the number of items kept in the native
  view hierarchy on Android where memory pressure is more common.
- A structured logger (`createLogger(tag)`) that is a no-op in production no
  accidental `console.log` output in release builds.

---

## Known trade-offs — being honest

**The 20-item cap.** The spec says fetch the first 20 IDs, so that is what I did.
In a real product I would implement infinite scroll with `onEndReached` and React
Query's `useInfiniteQuery`, appending the next batch of IDs without refetching
what is already cached.

**Search is client-side only.** The debounced filter runs over the 20 in-memory
stories with no additional network calls — exactly as specified. This means search
results are bounded by what was fetched. Searching the full HN corpus would need
the Algolia HN Search API as a separate endpoint.

**Scroll position stored as a pixel offset.** This works correctly in normal use
but would drift if the list refreshed and item heights changed between navigations.
A more robust production approach would store the first visible item ID and use
`scrollToIndex` to restore position, which survives re-renders cleanly.

**No E2E tests.** Detox or Maestro were out of scope for this window. The two most
critical flows — bookmark surviving a cold restart and scroll position restoring —
are covered at the unit and component-interaction level. An E2E test would catch
the native-layer edge cases that Jest cannot reach.

---

## Section 02 — Technical Questions

### Q1 — Bridge vs JSI & The New Architecture

The legacy Bridge worked by serialising every call between JavaScript and native
to JSON, queuing it asynchronously, and deserialising it on the other side. This
meant any operation that needed a synchronous result — reading layout dimensions
before paint, for example — required workarounds, and the sheer volume of
serialisation on complex screens created measurable overhead. JSI (JavaScript
Interface) solves this by embedding a C++ host object directly into the JS engine
(Hermes), so JavaScript can hold a reference to native objects and call them
synchronously without any serialisation step at all. Fabric extends this to the
renderer: instead of a JS-only shadow tree reconciled asynchronously, the layout
tree is a shared C++ structure that both threads can read and write, unlocking
synchronous layout queries and React 18 concurrent features in React Native.
TurboModules apply the same model to native modules — they load lazily on first
use rather than all at startup, and each call is a direct C++ invocation rather
than a bridge message. The practical result is that the async queue ceases to be
a fundamental constraint, not just something patched around — which closes a real
chunk of the perceived gap between React Native and fully native development.

---

### Q2 — Diagnosing a Janky FlatList

The first thing I reach for is Flipper's React DevTools Profiler alongside the
in-app FPS overlay (`react-native-performance` or the built-in Perf Monitor) to
confirm frames are dropping specifically on scroll and not on initial mount — they
have different root causes. I also check Android's GPU Overdraw visualiser early;
if overdraw is the problem then no amount of JS-side memoisation will help, because
the bottleneck is on the render thread, not the JS thread. Once I have confirmed
it is a JS-thread issue, I work through fixes in order of leverage: first, add
`keyExtractor` and `getItemLayout` — `getItemLayout` alone can eliminate dozens of
native measure calls per scroll frame on a list with fixed-height rows and is
consistently the highest-impact change. Second, wrap `renderItem` in `useCallback`
and the row component in `React.memo` — without both together `memo` achieves
nothing because the prop reference changes on every parent re-render anyway.
Third, tune `removeClippedSubviews`, `windowSize`, and `maxToRenderPerBatch` to
reduce the number of items held in the native view hierarchy, which matters on
low-RAM Android devices in particular. Fourth, if rows contain images, make sure
they are pre-sized and cached — layout recalculation triggered by late-loading
images is a common frame drop source that looks like a list problem but is actually
an image problem. I profile after each individual change rather than applying them
all at once, because compounding fixes makes it impossible to know which one
actually mattered.

---

### Q3 — useCallback and useMemo

The scenario where `useCallback` provides a measurable, verifiable benefit is a
`FlatList` rendering 200+ items where `renderItem` is defined inside the parent
component. Without `useCallback`, that function is a new reference on every parent
re-render. `React.memo` on the row component then sees a changed prop on every
render and re-renders every visible row regardless — the memo does nothing. Adding
`useCallback` gives the row component a stable reference to compare against, so
only the rows whose actual data changed re-render. You can verify this directly
in the React DevTools Profiler's "highlight updates" mode and see the re-renders
drop. The scenario where `useMemo` makes things worse is wrapping a trivial
computation like `const hasItems = stories.length > 0`. The memoisation machinery
— allocating a closure, storing a dependency array, diffing it on every render —
costs more cycles than the comparison itself would have. The mental model I use:
memoize only when the result is either (a) used as a prop or dep that triggers
downstream re-renders and (b) the computation itself is genuinely expensive or
the referential identity matters to something downstream. Everything else is noise
that makes the code harder to follow for the next person.

---

### Q4 — State Management Decision

Context API is fine for values that change rarely, like auth or initial theme
settings, but it has no selector mechanism. Every consumer re-renders when the
context value changes, which becomes a real problem the moment anything
high-frequency — search queries, scroll offsets — shares a context with something
low-frequency. Redux Toolkit earns its setup cost when you need time-travel
debugging, a normalised entity cache, or strict reducer contracts that a large team
needs to enforce in code review. On a 15+ screen app with 5+ engineers it pays for
itself easily. For this app I chose Zustand. Its selector subscriptions
(`useStore(s => s.bookmarks)`) mean a component only re-renders when its specific
slice changes, the whole store is three lines of setup, and the `persist`
middleware with a custom MMKV adapter provides durable cold-start storage without
any additional wiring. What would change my mind: if the app grew to need a
normalised entity cache shared across 8+ screens — the same story object being
updated from multiple entry points — I would look hard at RTK Query's cache
normalisation. And if the team grew to 5+ engineers who needed strict reducer
contracts and devtools for debugging production state, Redux Toolkit's ceremony
would start earning its cost.

---

### Q5 — Offline-First UX Strategy

I detect connectivity using `@react-native-community/netinfo` and subscribe to
state changes at app startup. The key thing I always do is persist the last-known
connectivity status to Zustand-backed storage immediately — not wait for the first
native event — so the offline banner renders correctly on cold start before any
network event has fired. For caching, React Query's `staleTime` and `gcTime`
handle in-session persistence automatically. For cross-restart persistence I would
wire up `@tanstack/query-persist-client-core` with an MMKV adapter to serialise the
entire query cache to disk, so users see their last-fetched stories instantly even
with no connection. Cache invalidation strategy: set `refetchOnReconnect: true` so
queries mark themselves stale the moment connectivity returns, and show a subtle
"refreshed" indicator rather than a disruptive full reload. The core trade-off is
staleness versus a blank screen — stale data with a clear timestamp is almost
always better UX than an empty list with a spinner that never resolves. This
approach breaks down on write-heavy screens that involve optimistic updates
needing conflict resolution on reconnect; that is a different problem that needs
something like WatermelonDB or a purpose-built sync queue, which I would reach for
if the app's data model required it.

---

## What I would do differently with more time

Pagination is the most obvious missing piece. The 20-item cap is fine for the
assessment but would frustrate a real user immediately — I would swap the current
query for `useInfiniteQuery` and trigger the next batch of IDs on `onEndReached`.
I would also add Detox or Maestro end-to-end tests for the two flows that actually
require a running device to verify correctly: bookmark surviving a cold restart and
scroll position restoring after navigation. Those are exactly the edge cases a unit
test cannot catch. The scroll-position restoration works reliably in normal use but
storing a pixel offset is brittle if the list refreshes while navigating — storing
the first visible item ID and restoring with `scrollToIndex` would be more robust.
And the favicon fetch degrades to a grey placeholder when Google's S2 service fails
or is blocked; in a production app I would include a small set of inline icons for
common HN sources rather than depending on an external service for a UI element.
