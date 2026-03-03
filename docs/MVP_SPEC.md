# Idea Jar MVP Specification

## Scope
This MVP includes:
- Clerk auth and user profile foundation
- Jar + membership + ideas + event lifecycle
- Memory photos upload/view
- Assistant threads/messages with normalized search/recommend output
- Saved items from Assistant results

Out of scope for MVP:
- Subscriptions/paywall
- Push notifications
- Calendar sync
- Realtime presence/activity feed
- Advanced analytics

## Feature acceptance criteria

### Auth and profile
- A new user can sign up and sign in with Clerk.
- Protected app and API routes require authentication.
- Profile record exists in Postgres with display name and optional home location.

### Jars and membership
- Authenticated user can create/list/update/delete jars.
- Owner/member authorization is enforced.
- Invite token-based join flow allows second user to join jar.
- Member list returns owner/member roles.

### Ideas
- Member can create/list/update/delete ideas within jar.
- Idea fields: title required, category/location/notes optional.

### Events
- User can create an event from one or more jar ideas with schedule.
- User can complete event with rating and notes.
- Completion supports archive as memory or throw-back state.

### Photos
- User can upload image file (size/type validated) to completed event.
- Uploaded photo metadata persists in DB and can be listed by event.
- Non-members cannot access jar-scoped photo endpoints.

### Assistant
- User can create/list/rename threads.
- User can send messages; conversation history is persisted.
- Backend returns normalized result payload with `summary`, `places[]`, and `links[]`.
- Provider details are not exposed to UI contracts.

### Saved items
- User can save place/link result from Assistant output.
- User can list saved items scoped to own profile.

### Reliability and safety
- APIs return structured errors with `traceId`.
- Assistant requests have basic rate limiting and provider error handling.
- Secrets are not committed; `.env.example` documents required variables.

## Definition of Done
- New user can:
  - sign in
  - create jar
  - add ideas
  - generate + complete event
  - upload/view memory photo
  - create assistant thread
  - send message and receive normalized results
  - save an assistant result item
- Works locally with documented setup and on Vercel preview with environment configuration.
