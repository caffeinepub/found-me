# Found Me powered by Allure Commerce

## Current State
- Landing page with domain search, deterministic AI visibility report for any domain entered
- Login page exists but is fake — submitting email just shows a "check inbox" state, no real auth
- No internal dashboard/framework exists
- Domain validation is non-existent: any string (including xyz.com) returns a full report

## Requested Changes (Diff)

### Add
- Real Internet Identity (II) authentication on the Login page — users click "Sign in with Internet Identity" and get authenticated on-chain
- Internal dashboard page (`/dashboard`) only accessible when logged in — shows a list of previously analyzed domains and allows re-running reports
- Backend domain-existence check via HTTP outcalls — before generating a report, the backend pings `https://<domain>` and returns an error if the domain is unreachable or doesn't resolve
- Error state in the UI when domain validation fails: clear message like "We couldn't reach that domain — please check the URL and try again"

### Modify
- LoginPage: replace fake email flow with Internet Identity sign-in; after login redirect to /dashboard
- HomePage search: after submitting, call backend `validateAndAnalyzeDomain(domain)` instead of instantly generating on frontend; show error state if domain is invalid
- Navigation: show "Dashboard" link when user is authenticated, show "Login" when not

### Remove
- Fake email magic-link flow from LoginPage
- Pure frontend-only `generateResult()` deterministic function — move logic server-side or keep on frontend only AFTER domain is validated

## Implementation Plan
1. Select `authorization` and `http-outcalls` Caffeine components
2. Generate Motoko backend: `validateDomain(domain: Text) : async Result<Bool, Text>` — does HTTP GET to domain, returns ok(true) if reachable, err(message) if not
3. Frontend: wire Internet Identity login using useInternetIdentity hook, add /dashboard route showing saved domain searches (stored in local state), update HomePage to validate domain against backend before showing report, add error state UI
