# ADR-001: Pragmatic Feature Architecture (not strict FSD)


## Decision
Vertical feature slices borrowing two ideas from FSD: features are self-contained slices, and the unidirectional dependency rule (features never import from each other; both import from `shared/`). The `pages`, `widgets`, and `entities` layers from strict FSD are not used, React Native navigation doesn't map to URL-addressable pages, and those layers add overhead without payoff at this scale.

## Consequences
A new engineer can find any code in under 30 seconds by feature name. The dependency rule is enforceable with ESLint as the app grows. Adding a third feature requires zero structural decisions.
