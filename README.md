# TravelMate

Your entire journey. Beautifully planned.

TravelMate is a native iOS and Android travel planning app built with Expo, React Native, TypeScript and Expo Router. The project starts with a polished, local-first product shell; live integrations are enabled only when their server credentials and approved providers are configured.

## Architecture

- **Mobile app:** Expo SDK 54, React Native, TypeScript, Expo Router. Feature screens live under `app/`; reusable UI and domain modules live under `src/`.
- **State:** Zustand for small client state; AsyncStorage-backed persistence can be added per feature. TanStack Query is reserved for remote server state as API features arrive.
- **Backend:** Supabase Auth, Postgres, Storage and Edge Functions. SQL migrations under `supabase/migrations`; RLS is the access boundary. No service-role key belongs in the app.
- **Integrations:** provider adapters behind `src/lib`; empty credentials select clearly labeled local demo data. Routing, weather, FX and AI must come from real providers before they are presented as live.
- **Images:** use attributed, destination-specific provider assets and local fallbacks; never random stock imagery.

## Screen map

```text
Onboarding → Explore (home) → Destination details → Create trip wizard
                         ├→ My Trips → Trip overview → Day itinerary
                         ├→ Map → Route details
                         ├→ Budget → Expense entry → Group settlements
                         └→ Profile → Settings / Documents / Checklist
Explore also links to search, tips, stays, food, weather, road-trip planning,
savings recommendations, assistant, collaboration and notifications.
```

The five persistent destinations are Explore, My Trips, Map, Budget and Profile. Milestone 1 wires these tabs and a meaningful local trip-creation flow; feature destinations are staged for subsequent milestones.

## Database foundation

The initial migration establishes profiles, trips and membership with UUIDs, timestamps, indexes, owner membership and RLS. The schema roadmap expands to itinerary days/activities, places, expenses/splits, bookings, private documents, checklists, tips, comments, notifications and currency snapshots. Private trip access is checked through membership; documents belong in a private Storage bucket with policies derived from trip membership.

## Roadmap

1. **Foundation (current):** Expo setup, design tokens, navigation, local trip creation, Supabase profile/trip schema and RLS.
2. Discovery: destination search/details, licensed image provider and bookmarks.
3. Trips: trip wizard, editable itinerary and scheduling.
4. Maps: provider map, geocoding and real route geometry.
5. Budgets: expenses, original currency snapshots and settlements.
6. AI and savings: server-side assistant proposals with user approval and sourced savings.
7. Travel tools: road trips, stays, dining, weather, documents and packing.
8. Offline and collaboration: sync/conflict model, sharing and roles.
9. Production: security, accessibility, performance, platform builds and QA.

## Setup

1. Install Node.js LTS and run `npm install`.
2. Copy `.env.example` to `.env` and set Supabase URL/public anon key only when using the backend.
3. Apply `supabase/migrations/0001_foundation.sql` to a Supabase project.
4. Run `npm start` and open the project with Expo Go or a native development build.

No API keys are required for the local shell. Real maps/routing, weather, currency and AI require provider credentials and backend work; no live data is implied by the demo content.
