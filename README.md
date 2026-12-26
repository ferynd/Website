# My Website & Digital Garden

Welcome to my personal website project! This repository is a monorepo containing all of my creative and technical projects – including interactive games, handy tools, and travel trip logs. The site is built with Next.js (App Router) and Tailwind CSS for a modern, fast, and scalable user experience. It serves as a hub (a "digital garden") where I curate projects, ideas, and adventures in one place.

## Tech Stack

- **Framework:** Next.js (using the App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (with official plugins for forms & typography)
- **Deployment:** Cloudflare Workers, via the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`)
- **Backend Services:** Firebase (Authentication & Firestore, used in certain tools)

This stack means the site is mostly a static front-end with some dynamic client-side features, plus a handful of server-side API routes (running inside the deployed Worker, never the browser) that call external AI/media APIs using server-only secrets. Firebase is used as a backend for data-heavy features (e.g. saving user data for certain tools like the Trip Cost calculator or Calorie Tracker).

### Shared UI tokens

Static tools under `/public` share utility classes and color tokens defined in `public/shared-styles.css`:

- `.hbar` with `.hbar-fill` and `.hbar-marker` draws horizontal KPI bars on a 0–150% scale with a 100% marker.
- `.kpi-row` standardizes KPI label/value layouts.
- `--chart-1-hex` … `--chart-8-hex` variables supply chart colors consumed via `CONFIG.CHART_COLORS`.

## Project Structure

The project uses a flat, intuitive structure to organize content. The main directories are:

### /app – Next.js application pages and routes

Each folder under /app represents a URL path segment. Key pages include:

- **app/page.tsx** – The home page (landing hub)
- **app/games/page.tsx** – The Games listing page (shows all games)
- **app/tools/page.tsx** – The Tools listing page (shows all tools)
- **app/trips/page.tsx** – The Trips listing page (shows all travel logs/itineraries)
- **app/style-guide/page.tsx** – A Style Guide page (for UI components and theming)
- **app/\[section\]/...** – Other sections can be added similarly (each with their own subfolder and page.tsx)

Under each section, the Next.js App Router allows further nesting. For example, the Trip Cost tool has its own subdirectory under app/tools/trip-cost/ with multiple components and utilities inside.

The app/layout.tsx file defines the layout applied to all pages (e.g. it includes the site &lt;Nav&gt; and global styles). The app/globals.css file contains global Tailwind CSS styles (included in every page).

### /components – Reusable React components

Common UI elements (buttons, inputs, navigation bar, cards, etc.) reside here, especially if used in multiple pages. Currently, some shared components include:

- components/Nav.tsx – The navigation bar (site header with links)
- components/Button.tsx – A custom button component (with variants/styles)
- components/Input.tsx – A custom text input field
- components/Select.tsx – A custom select dropdown
- components/ProjectCard.tsx – A card layout for displaying project info

These components are imported into pages as needed. For example, the navigation bar &lt;Nav /&gt; is used on several pages, and the Style Guide page renders the Button, Input, Select, etc., to demonstrate the styling.

### /content – Markdown content (planned)

This is intended for any long-form content such as blog posts, articles, or trip write-ups in Markdown/MDX format. For example, travel journals or blog entries can be written as .md files here. The site can be configured to read these files and generate pages from them (using an MDX library), making it easy to add written content without building a new page by hand. _Currently, this folder is a placeholder (no significant content yet), but it’s set aside for future expansion._

### /lib – Libraries and utilities

Helper functions, configuration files, and utilities live here. (For instance, if we externalized complex logic or needed shared utility modules, they would go in /lib.) At the moment, this folder is minimal, since most logic is either in components or specific to a tool, but it exists to hold things like API clients, configuration, or context providers that are not React components.

### /public – Static assets and standalone content

This houses all static files that are served as-is. It's the home for self-contained HTML/JS games and tools, as well as images, icons, and other static files. Any folder you put here is accessible directly via URL. For example, a game placed in public/games/MyGame/ would be accessible at your-domain.com/games/MyGame/index.html.

Inside /public, content is organized into subfolders:

- **public/games/** – Contains standalone game projects (each in its own subfolder with an index.html entry point and supporting assets).
- **public/tools/** – Contains standalone tools or apps (each in its own subfolder, e.g. a tool with its own index.html and resources).
- **public/trips/** – Contains static trip itineraries or travel pages (each as a subfolder with an index.html).

**Note:** Because the site uses Next.js App Router, any route that doesn't have a specific Next.js page falls back to static assets if available. The Next.js pages (in /app) handle the main sections and their listings, while the actual game/tool content might be pure static files in /public (especially for projects that don't need React or dynamic rendering).

## Home Page (Hub)

The home page (/app/page.tsx) is the central hub of the site. It introduces the website as a "Digital Garden" and provides an overview of what you can find here. The home page displays three main categories – **Games**, **Tools**, and **Trips** – each with a brief description and an icon. For example, on the homepage you will see cards for:

- **Games** – _"Interactive projects and games built with code."_ Clicking this takes you to the Games section.
- **Tools** – _"Useful utilities and apps to solve problems."_ Links to the Tools section.
- **Trips** – _"A collection of travel logs, photos, and stories."_ Links to the Trips section.

Each category card on the home page has a distinctive icon (e.g., a game controller for Games, a wrench or calculator for Tools, an airplane for Trips) and a colored gradient border on hover. The cards are implemented in a responsive grid, so they look good on both mobile and desktop. The home page’s purpose is to help visitors navigate into the specific area they're interested in.

Additionally, the home page includes the site navigation bar (&lt;Nav&gt; component) at the top, which provides links to each section as well.

## Games Section

The **Games** section is for interactive projects, prototypes, or storytelling games. The main Games page (/games, generated by app/games/page.tsx) lists all available games with a title, description, and link. Each game is displayed as a card with an icon and a short description, offering a quick insight into the project.

Currently, the games listed are:

### Noir Detective Idea

_“An interactive detective story concept (Static HTML).”_

This is a noir-themed detective story prototype. It is a static web project contained in **public/games/noir_detective_idea/**. To play or view it, the Games page links to **/games/noir_detective_idea/index.html**, which loads the game’s HTML file. This project likely presents a narrative or interactive story in a noir detective style. All of the game logic and content are in the static HTML/JS files (it does not use React). The site’s role is just to link to it and provide navigation.

### Emeril: A World Divided

_“An interactive lore page for a world of lost magic and warring factions.”_

This is an interactive world-building lore page, also served as static content. Its files reside in **public/games/Emeril_A_World_Divided/**. The Games page links to **/games/Emeril_A_World_Divided/index.html** to open it. This project is essentially a mini website that presents the backstory and details of a fictional world (“Emeril”). It has custom styling and interactive elements like expandable sections or tabs for different factions. For instance, the static project includes custom CSS for faction colors and scripts for interactive tabs and reveal animations. It’s a self-contained HTML/CSS/JS experience separate from the main Next.js app.

**Integration:** Both game projects are static HTML/JS content, so they do not require Next.js to run. Next.js simply provides the wrapper site and navigation. Each static game page includes a link back to the main site (for example, a “Back to Hub” or “Home” link), so that users can easily return to the main website after viewing or playing the game. This ensures the static projects feel integrated with the overall site.

To add a new game in the future, you would follow the same pattern: build the game as an HTML/JS project and place it under public/games/&lt;GameName&gt;/, then add a typed entry to `app/lib/productManifest.ts`. The Games page derives its cards from that manifest.

## Tools & Utilities Section

The [shared nutrition research pipeline](docs/nutrition/research-pipeline.md) provides local deterministic-source and copy/paste research jobs for the tracker and recipe tool. [Ingredient-list import](docs/nutrition/ingredient-import.md) validates assistant-prepared lists. Calculation, fitting, the Import workspace, and Library search are implemented in the tracker with ingredient, meal, and nutrient v2 write flags false. The static curated catalog holds the reviewed population batches. The [2026-11-09 requirements review](docs/nutrition/REQUIREMENTS_REVIEW_2026-11-09.md) separates implemented code from deployed rules and populated data.

The **Tools** section contains practical apps and utilities. Its main page (/tools, generated by app/tools/page.tsx) lists all tools with a name, description, and link (similar to the Games page). Catalogue cards come from `app/lib/productManifest.ts`; the generated inventory is [docs/product-inventory.md](docs/product-inventory.md). Current catalogue routes: `/games/noir_detective_idea/index.html`, `/games/Emeril_A_World_Divided/index.html`, `/tools/transcriber`, `/tools/shows`, `/tools/conflict-tracker`, `/tools/trip-planner`, `/tools/date-night`, `/tools/trip-cost`, `/tools/recipe-standardizer`, `/tools/CalorieTracker/index.html`, `/tools/social-security/index.html`, `/tools/social-security-calculator/index.html`, `/trips/ChicagoTripItinerary/index.html`. The tools can be either static web apps (located in public/tools/...) or full React applications integrated into the Next.js app. Currently, the Tools section includes:

### Recipe Standardizer (Firebase-backed)

_"Paste a ChatGPT-converted recipe as strict JSON, then stage prep groups, execute with named results, check nutrition and export it to the Nutrition Tracker, scale, and save — a phone-first kitchen workflow."_

Ingredients without a tracker food can get one through a second copyable ChatGPT prompt. Paste back its strict per-100 g nutrition JSON, review each row (assign, rename, link an existing food, or skip), and the tool creates new Nutrition Tracker foods (quantity 1 = 100 g) without ever overwriting an existing food, then confirms the links at 100 g per unit.

This React tool lives under **app/tools/recipe-standardizer/**. The site makes no AI API calls: it provides a copyable ChatGPT conversion prompt, the user converts a recipe to strict JSON in ChatGPT manually, and pastes the JSON back. The importer validates strictly (exact-path errors, plus structural chronology checks over the workflow references), then renders the recipe as accordion sections (Overview / Ingredients / Prep / Execution / Nutrition / Scaling / JSON — only Overview open by default) with a one-line sticky jump bar, gram-first quantities with secondary equivalents, and non-destructive scaling (servings / multiplier / target weight / portions). Recipes are organized around named intermediates: prep groups (named staged inputs with a destination, a schedule — at the start, during a named wait, after a section, or just in time — a holding note, and an exact first-use step) and named step results ("crust mixture") that later steps consume, so execution steps read "transfer the crust mixture" instead of re-listing ingredients (the underlying quantities stay one collapsed "Verify contents" disclosure away). The Overview timeline separates active work from passive waits, nests work that happens during a wait, and keeps alternative timing paths in a collapsed disclosure. Older saved recipes (schema v1) load silently through a compatibility path and render through the same views with conservatively derived groups. The Ingredients panel groups rows by prep group with modes for Shopping / Pantry and Grocery Category; checklist ticks persist for saved recipes in this browser's local storage, per device, and are not synced. Unsaved imports keep ticks only for the current session. Renaming an ingredient updates all structured displays and opens a review of affected step text so instructions never silently contradict the substitution. Recipes save per-user to `artifacts/recipe-standardizer/users/{uid}/recipes`, and edits to a saved recipe always prompt update / save-as-new / cancel. Ingredients carry a Nutrition Tracker link; automatic name matches are suggestions. Tap the badge to search, confirm with a grams-per-unit basis, mark no match, or clear the link. Deleted, renamed, or changed foods are flagged for review.

The Nutrition panel totals all 24 Nutrition Tracker nutrients from confirmed, current links only. It distinguishes complete from partial coverage (by ingredient count and grams), marks partial totals as lower bounds ("≥"), offers total / per serving / per portion / per 100 g cooked (flagged when it relies on an estimated final weight), follows live scaling, and lists every ingredient it could not count with a reason and a direct link or edit action. Values use raw ingredient data; cooking losses aren't modeled.

Export to the Nutrition Tracker saves the recipe as one food, per portion (preferred when the recipe has portions) or per 100 g cooked (requires the measured cooked weight). Quantity 1 equals one portion or 100 g. Partial coverage needs explicit confirmation, including when every ingredient is linked but a nutrient is only a lower bound or saved as 0. Exports never replace an existing food: re-exporting updates only the food this recipe created, asks first if it was edited in the tracker, and the panel flags exports that are out of date.

If the same recipe is saved or deleted in another tab or device, the open copy shows a notice, and saving asks whether to reload, overwrite (export links are kept), or save as a new recipe — nothing is overwritten silently by the current app. Older cached clients can bypass this guard (see SECURITY.md).

Baking a scale lists equivalent measures that can't be rescaled (ranges, prose like “a generous handful”). Kept ones are marked “not rescaled after N× bake” everywhere, including the saved recipe and copied JSON, until edited.

### Conflict Tracker (Firebase-backed)

_"A private place to reflect after conflict, preserve what happened, track what each person is owning, and notice patterns over time."_

This React tool lives under **app/tools/conflict-tracker/** and follows the same Firebase Auth + Firestore architecture as Trip Planner and Date Night.

Key features:
- **Two-person tracker:** Conflicts are grouped under a shared tracker representing a pair of people. The creator defaults to Person A; Person B claims their role by joining via email invite or directly in the app.
- **Independent reflections:** Each person fills out their reflection privately after things have cooled down. Reflections remain hidden from the partner until both sides submit.
- **Reveal on both submit:** Once both reflections are submitted, they appear side-by-side with an interpretation comparison ("what I thought they meant" vs. what they actually meant).
- **Shared section:** After both reflections are submitted, a shared section unlocks for mutual clarifications and commitments (editable by Person A or admin for MVP).
- **Per-person resolution:** Each person independently marks the conflict as resolved via checkboxes. Status is computed as open / partially_resolved / resolved.
- **Trend dashboard:** Aggregates tag frequency, repeated unmet needs, severity sparkline, resolution counts, active commitments, and repair highlights across all conflicts in the tracker.
- **Custom tags:** Default tag suggestions plus free-entry custom tags saved per tracker.

Data persists under `artifacts/conflict-tracker/trackers/{trackerId}/conflicts/{conflictId}/reflections/{personA|personB}`. Typed helpers in `app/tools/conflict-tracker/lib/`.

### Movie/TV Show Tracker (Firebase + Gemini-backed)

_"Track shared watchlists, ratings, notes, and mood-based recommendations."_

This React tool lives under **app/tools/shows/** with Worker (OpenNext) API routes in **app/api/classify/** and **app/api/recommend/**. Gemini is used as a plain text-in / JSON-out helper for title classification/expansion and watch recommendations. Model choices are client-safe metadata in **app/lib/aiModels.ts**, with local device settings for classification (`gemini-3.1-flash-lite` by default) and recommendations (`gemini-2.5-flash` by default). Recommendation candidates include Watching, Planned, On Hold, and Completed shows that relevant viewers marked as rewatchable.

### Transcriber (Firebase + OpenAI + Gemini-backed, admin-only)

_"Upload a long recording and get a cleaned, speaker-labeled, timestamped transcript."_

This React tool lives under **app/tools/transcriber/** with Worker (OpenNext) API routes in **app/api/transcriber/**. Unlike every other Firebase-backed tool on this site, it is restricted to a single account (the site admin) rather than any signed-in user, and it has no Firestore persistence at all — nothing about a transcription run is saved once the browser tab closes (settings and speaker-profile data persist locally in that browser's localStorage/IndexedDB, never server-side).

Key features:
- **Upload:** accepts a single recording (`.m4a`, `.mp3`, `.wav`, `.aac`, `.ogg`, or `.webm`), validated client- and server-side against a provider-aware upload cap (25 MB for the OpenAI providers, or 95 MB when OpenAI's auto-optimize/chunking setting is on — see below; 95 MB for Gemini), with speaker names/voice notes managed in a Speaker Profiles panel (defaulting to Kait/James, with optional recorded or uploaded voice-reference clips) and optional free-text context notes.
- **Long/large OpenAI recordings:** `gpt-4o-transcribe-diarize` caps audio at 1500s and OpenAI caps a single upload at 25 MB. When a recording exceeds either (and the "auto-optimize & chunk" setting is on, default), the browser decodes it once, removes long silences, optionally speeds it up (default 1.2×, raising pitch slightly — configurable down to 1.0×), splits it into chunks under both caps, transcribes each chunk through the same route, and stitches the results back into one transcript with every timestamp remapped to the original recording's time — the original file is never itself uploaded to the server in this path.
- **Transcription providers:** an inline picker selects between OpenAI `gpt-4o-transcribe-diarize` (`response_format: diarized_json`, speaker labels mapped onto the provided names, optional known-speaker reference clips), OpenAI `whisper-1` (timestamps only, no speaker labels), and direct Gemini transcription (client-orchestrated Files API upload plus one or more windowed `generateContent` calls for long recordings, speaker identity inferred from names/notes/context). An optional auto-fallback setting hops to a backup provider on failure; otherwise a diagnostics-and-retry panel appears.
- **Cleanup pass:** the raw transcript is split into overlapping ~15-minute windows and sent chunk-by-chunk to Gemini with a strict JSON-only, preservation-first prompt that fixes obvious speaker misattributions and transcription/punctuation errors without summarizing, rewriting, or softening the wording; uncertain speakers are left `Unknown` rather than guessed. Conservative hallucinated-filler suppression and same-speaker turn-merging run around this pass, and an optional argument-relevance tag can be requested in the same call. Chunk results are stitched back together by keeping only each window's non-overlapping "core" region, which prevents duplicated lines from the overlap by construction.
- **Correction failure handling:** if a chunk's correction call fails, its uncorrected segments are kept (never dropped) and the failure is counted; the final screen shows a clear "Completed with warnings: N of M correction chunks failed and were left uncorrected" banner when that happens. An optional strict-correction toggle aborts the whole cleanup pass on the first correction failure instead of falling back silently.
- **Output:** every successful run produces both a raw and a cleaned `[HH:MM:SS] Speaker: text` `.txt` transcript (Download/Copy for each, raw collapsed by default), plus a step-by-step progress view with elapsed time.
- **Access control:** gated to the exact admin email both in the UI (so other signed-in users never see the tool) and independently in every API route via a hand-rolled Firebase ID token verifier (`app/lib/verifyFirebaseAuth.ts`) — see `SECURITY.md` for why this doesn't use `firebase-admin`. The sign-in screen is login-only; account creation isn't offered since only the admin account can ever use the tool.

### Date Night Roulette (Firebase-backed)

_"Spin to pick a random date idea and modifier, log how it went."_

This React tool lives under **app/tools/date-night/** and mirrors the Trip Planner architecture with Firebase Auth + Firestore listeners, plus wheel-specific pure logic modules.

Key features:
- **SVG wheel sequence:** rarity + item wheels for dates and modifiers with weighted slices, pointer landing math, and spin easing.
- **Accept/veto state machine:** spins are local-first, accepts persist `pending-review` rolls, vetoes increment source counters and reroll.
- **Pending review workflow:** two participant review columns (1-9 labeled scoring), photo uploads with client-side compression, and completion handling.
- **Admin participant panel:** add/edit participant UIDs + display names directly in-app.
- **Batch list management:** downloadable CSV templates plus batch upload support for date ideas and modifiers.
- **History & stats:** most-loved dates, veto leaderboards, dormancy ranking, weekly streak, and score histogram.

Data persists under `artifacts/date-night/**` with `couples/main`, `settings/global`, `dates`, `modifiers`, and `rolls`.

### Trip Planner (Firebase-backed)

_“Plan collaborative itineraries with timelines, saved ideas, and a future map view.”_

This React tool lives under **app/tools/trip-planner/** and now mirrors the Trip Cost Firebase integration end-to-end:

- **Authentication:** Reuses the existing Firebase Auth configuration so users sign in with the same credentials they already use for Trip Cost.
- **Realtime Firestore:** Planner metadata, scheduled events, activity ideas, and audit history are stored under `artifacts/trip-planner/**`. Helper modules (`lib/firebase.ts`, `lib/db.ts`, `lib/image.ts`) encapsulate Firebase initialization, typed collection builders, and client-side uploads.
- **State management:** `PlanContext.tsx` subscribes to the planner, events, ideas, and changelog collections, exposing CRUD helpers and utilities for uploads, audit logging, and computed day schedules.
- **Timeline UI:** A drag-to-move, resize-to-adjust grid that renders itinerary items across days with customizable increments. Create, edit, drag, display, and daily recurrence all use the planner timezone, including DST gaps and overnight end times.
- **Idea Library:** Side panel for searching curated activities and injecting them into the schedule.
- **Settings & Map Preview:** Controls for timeline cadence, timezone, and a placeholder map area that will eventually stream Leaflet + OSM tiles.

### Trip Cost Calculator

_“A ledger-first trip expense tracker: who paid, who owes, budget caps, and settlements.”_

Travelers can be added by name and later linked by an admin to an existing registered account without creating a duplicate or resplitting saved expenses. Budget caps, overage redistribution, and the default split are edited together and saved in one write. Removing a referenced traveler opens a scrollable list of all blocking expenses and payments; remove or reassign those records first. Removal rechecks the server trip and cleans the traveler’s settings in one transaction.

This is a comprehensive web application to help groups track shared expenses on trips and calculate who owes whom. It started as a simple client-side calculator but has been upgraded into a full-stack app using Firebase for persistence.

- **Updated January 2025:** The Trip Cost Calculator was completely rebuilt with Firebase Authentication and Cloud Firestore for persistent, multi-user functionality. This means users can create an account (or log in), create trips, add expenses, and the data will be saved to the cloud in real-time.
- **Updated February 2025:** The tool was refactored into modular components and some bugs (like a state update loop) were fixed for improved stability and maintainability.

#### Features

**Core Functionality:**

- **Multi-Trip Management:** Create and manage multiple trips, each with their own participants and expenses.
- **User Authentication:** Secure email/password login with user profiles (first name + last initial). Users must log in to use the app. (Authentication is handled by Firebase Auth.)
- **Real-time Collaboration:** Multiple users can view and edit the same trip simultaneously. Changes sync in real time via Firestore.
- **Smart Expense Splitting:**
- Even split among selected participants.
- Manual split by percentage or fixed amounts.
- Support for multiple payers per expense (e.g., two people split the payment for one item).
- **Balance Calculations:** Automatic calculation of how much each person paid vs. how much they owe, and a summary of who should pay whom to settle up.
- **Settlement Suggestions:** The app suggests optimal repayments to settle all debts (minimizing the number of transactions).
- **Payment Tracking:** Users can record payments (when someone pays someone else to settle a debt). The tool keeps a full history of these payments.
- **Saving:** Expenses and payments save as they are added. Budget caps, overage redistribution, and the default split share one Save control, so a settings change is a single write. Rejected settings saves retain your edits; saving over a changed trip requires confirmation of its latest revision.

**User Roles & Permissions:**

- **Admin (Site Owner):** There is a concept of an admin user (e.g., the site owner or a designated email). The admin has full control: can create or delete any trip, and manage all participants and expenses.
- **Regular Users:** A logged-in user can create trips and within those trips, they can add participants and expenses. Users can only see trips they created or trips to which they have been added as a participant.
- **Guest Participants:** Travelers can be added by name before they have an account. An admin can later link that same traveler to an existing registered account; past expenses stay on that traveler, and a second participant is not created. Until the link, they cannot sign in.
- **Expense Ownership:** Each expense record knows who created it. Only the creator of an expense or an admin can delete that expense. This prevents arbitrary deletion of expenses by other participants.

#### Technical Implementation

The Trip Cost Calculator is built as a Next.js React application integrated with Firebase. Key parts of the implementation:

- **File Structure:** All code for this tool lives under app/tools/trip-cost/:
- app/tools/trip-cost/page.tsx – The main component for the Trip Cost tool. This is a Next.js page (and a React component) that sets up the overall app UI and provides global state (using React context).
- app/tools/trip-cost/TripContext.tsx – A React Context provider that supplies trip data and functions (actions) to all components, so that deeply nested components can access and update global state easily.
- app/tools/trip-cost/components/AuthForm.tsx – Component for user sign-up/login form.
- app/tools/trip-cost/components/TripList.tsx – Component that shows the list of trips and allows creating a new trip.
- app/tools/trip-cost/components/TripDetail/ – A directory containing components for the detailed view of a single trip, split into sections:
  - TripDetail.tsx – Main container combining the sub-components for a trip.
  - ParticipantsSection.tsx – UI for managing participants in the trip.
  - ExpenseForm.tsx – Form to add a new expense.
  - ExpensesList.tsx – List of expenses already added.
  - BalanceSummary.tsx – Displays who owes who how much (with calculations).
  - PaymentHistory.tsx – List of payments that have been recorded.
  - ConfirmDeleteModal.tsx – A confirmation dialog for deleting a trip or an expense.
  - ... (and other related components like AuditLog.tsx, SettlementSuggestions.tsx if present).
- app/tools/trip-cost/constants.ts – Shared constants (like predefined categories or limits).
- app/tools/trip-cost/firebaseConfig.ts – Configuration for Firebase (contains Firebase project keys and an ADMIN_EMAIL constant to designate the admin user).
- app/tools/trip-cost/db.ts – Database helper functions to interact with Firestore (for example, functions to create a new trip document, update an expense, listen to changes, etc.).
- app/tools/trip-cost/utils/ – Utility modules, e.g., calc.ts for pure functions that handle calculation logic (splitting amounts, determining balances).
- app/tools/trip-cost/pageTypes.ts – TypeScript types/interfaces used by the Trip Cost app (for trips, expenses, users, etc.).
- **Data Architecture:** All persistent data is stored in **Firebase Cloud Firestore** under a specific path. The general structure is:
- artifacts/  
    trip-cost/  
    users/{userId} # User profiles with displayName, email, isAdmin flag  
    trips/{tripId} # Trip documents containing basic info (name, owner, etc.)  
    trips/{tripId}/participants/{participantId} # Participants sub-collection for each trip  
    trips/{tripId}/expenses/{expenseId} # Expenses sub-collection for each trip  
    trips/{tripId}/payments/{paymentId} # Payments sub-collection for each trip  
    trips/{tripId}/audit/{logId} # Audit log entries (admin-only, logs actions)
- Every trip has its own subcollections for participants, expenses, payments, and an audit log. This structure makes it easy to listen to changes on a trip's data.
- **Firebase Security:** Firebase Security Rules are set up to enforce permissions:
- Only authenticated users can read/write.
- Users can only access trips if they are the owner or a participant.
- Only the admin user (matching ADMIN_EMAIL in config) can create or delete trips (to prevent random users from spamming new trips globally).
- Only admins or the user who created an expense can delete that expense (similarly for payments).
- Audit logs are read-restricted to admins.
- **Real-time Sync:** The app uses Firestore’s real-time listeners (onSnapshot) to get live updates. When a user is viewing a trip, the app subscribes to changes on that trip’s subcollections (participants, expenses, payments, etc.). This way, if another user on a different device makes an update (adds an expense, for example), everyone sees the update instantly.
- **State Management:** Largely handled via React context (TripContext) and local component state for form inputs. Because Firestore provides the source of truth, the app state is basically a reflection of the Firestore data at any given time.
- **Performance:** Firestore queries are kept specific (loading only the data for the current trip in view, or a summary list of trips the user has access to). Also, writes are batched or atomic where appropriate to maintain consistency (for example, adding an expense might involve a transaction to update balances, which is handled in the backend rules or with careful client logic).
- **Audit Trail:** For administrative oversight, every significant action (creating a trip, adding an expense, recording a payment, etc.) can be logged to an audit subcollection with details on who performed it and when. There might be a UI in the Trip Detail view for admins to view the audit log.

**Configuration for Development:** A few steps are needed to run the Trip Cost tool on your own: 1. **Firebase Setup:** You should have a Firebase project. The Firebase config (API keys, project ID, etc.) should go into app/tools/trip-cost/firebaseConfig.ts. It exports an object with all the keys needed to initialize Firebase, as well as an ADMIN_EMAIL constant.

// Example snippet from firebaseConfig.ts  
export const firebaseConfig = {  
apiKey: "ABC123...",  
authDomain: "your-app.firebaseapp.com",  
projectId: "your-app",  
/\* ...other keys... \*/  
};  
export const ADMIN_EMAIL = '<your-email@example.com>';

Use your own Firebase project credentials here. The ADMIN_EMAIL should be set to the email you want to have admin privileges (often your own email).

1. **Firebase Project and Data:** The tool expects a Firestore database with the structure outlined above. Make sure to create proper security rules or use the provided ones if available. The tool code may assume certain indexes or rules; refer to the code or comments for any specifics.
2. **Environment Variables:** If you prefer not to hardcode firebase config in the repo, you can use environment variables (Next.js supports a .env.local file). However, since this project is deployed on static hosting, the Firebase config is currently included in the client bundle (which is generally fine for Firebase – the security comes from rules, not from hiding API keys).

Usage: When you navigate to /tools/trip-cost in the running app, it will prompt you to log in or sign up. Once authenticated, you can create a trip and start adding expenses.

_Note:_ This Trip Cost tool was originally a simpler project that reset on page reload. The 2025 rebuild turned it into a persistent multi-user app with authentication and real-time database. The additional complexity (user accounts, live sync) made it a great exercise in using Firebase with Next.js.

### Nutrition Tracker (Calorie Tracker)

_“Log meals, track full nutrition, monitor energy trends, and auto-generate targets from your profile and weight history.”_

This is a full-featured nutrition tracker built as a static client-side app (plain JS/HTML, no React). It lives in **public/tools/CalorieTracker/** and is accessed at `/tools/CalorieTracker/index.html`. Firebase Auth and Firestore provide persistent, per-user storage across sessions and devices.

**Ingredient expansion:** [CalorieTracker #59-#80](backlogs/calorie-tracker.md) and the [2026-11-09 requirements review](docs/nutrition/REQUIREMENTS_REVIEW_2026-11-09.md). The tracker has an Import workspace and a Library tab. Calculation and fitting are implemented. Ingredient, meal, and nutrient v2 write flags are false. The static curated catalog holds the reviewed population batches, and the [ingredient catalog](docs/nutrition/ingredient-catalog.json) queue still has unresolved items. A code merge is not a populated catalog or a rules deploy. The legacy Today flow below remains the production logging path.

#### Tab structure

| Tab | What it does |
|---|---|
| **Today** | Daily food log, food database, paste-and-parse staging area, exercise sessions, and a compact macro header |
| **Ingredient Import (Beta)** | Ingredient Import workspace, separate from Today. With the shipped flags false, export does not save or log a meal. A committed meal save, behind `MEAL_STORE_WRITES_ENABLED` and `INGREDIENT_STORE_WRITES_ENABLED`, still does not log. A failed or cancelled import says existing foods and the diary were not changed. **Return to Today** switches back. Diary add stays a separate explicit action. |
| **Library** | Search and review shared ingredient profiles. Private add, edit, and save are not enabled. |
| **Nutrients** | Full micronutrient breakdown with filter chips, daily-floor vs. 7-day-average tracking, UL warnings, and a multi-series Chart.js chart |
| **Energy** | Weight upload (CSV), empirical TDEE/rest-day estimation, missing-day fill, vacation-range fill, underreporting true-up, and estimate management |
| **Profile & Goals** | Body metrics (age, sex, height, weight, body fat), baseline activity level, goal type, target weight/date, and the auto-target generator |
| **Settings** | Manual baseline target overrides for every macro and micronutrient; data export buttons |

#### Firebase collections

All data lives under `artifacts/${appId}/users/{userId}/`. `appId` is configured in
`public/tools/CalorieTracker/config.js` and resolves to `window.__app_id` when present
(Canvas / hosted environment) or falls back to `’default-app-id’`. **Production rules authorize only `default-app-id`** (AR-02/F-138), which is what the tool uses on jamesberto.com. The `window.__app_id` (Canvas) mode is unsupported against the production project, and any other namespace is denied. A read-only scan on 2026-10-20 found CalorieTracker data only under `default-app-id`.

- `targets/baseline` — baseline nutrient targets
- `dailyEntries/{YYYY-MM-DD}` — per-day food log, exercise sessions, estimate metadata
- `foodItems/{foodId}` — user’s saved food database
- `weightEntries/{docId}` — weigh-in readings (from CSV upload)
- `profile/userProfile` — body metrics and activity level
- `goals/goalSettings` — goal type, target weight/date, and manual target overrides

#### Energy model (plain-English summary)

The **Energy** tab runs a statistical analysis engine (`analysis/engine.js`) on the user’s weight history and calorie log:

1. **Profile-based fallback** — uses Mifflin-St Jeor or Cunningham RMR multiplied by a PAL factor when there is not enough data.
2. **Empirical TDEE** — once the user has enough paired weight+calorie days (≥14 days rough, ≥42 days high confidence), the engine fits a multi-horizon rolling TDEE using EWMA-smoothed weight trends and linear regression, with an OLS water-weight noise correction layer for high-sodium and high-carb days.
3. **Confidence and data sufficiency** — each estimate is tagged rough / moderate / high based on how many complete data days are available; the UI shows the confidence level so the user knows how much to trust the number.
4. **Exercise integration** — `exerciseSessions` entries use MET-based estimates (2024 Compendium), overridable by wearable or manual calorie values. The calorie priority per session is: manual override > wearable reading > MET estimate. The day-level `dayActivityLevel` quick-select provides a simpler alternative when detailed session logging is not needed.
5. **Missing/vacation/true-up estimates** — the engine identifies days with no log and can fill them with a statistical estimate, flag vacation ranges with a calorie estimate for the day type, or apply an underreporting true-up adjustment. Estimates are stored as synthetic food items with `entryType: ‘estimate’`; they can be locked (to prevent auto-overwrite) or individually removed without affecting real logged foods. Blank-day synthetic entries include historical micronutrient averages (fiber, potassium, calcium, etc.) derived from real logged food, scaled to the estimated calorie total.

#### True-up candidate model

`getTrueUpCandidates()` uses **candidate-centered** evidence windows: each candidate day D is tested with `[D−preDays, D+postDays]` intervals (14d/28d/42d) so evidence comes from both before and after the candidate, not solely preceding history. Each interval requires a minimum number of future weight readings after D to reduce false positives. Reference TDEE is derived from blocks *outside* the candidate interval to avoid the circularity of using a rolling TDEE that was itself distorted by the missing calories. Days that pass age and classification filters but lack sufficient post-candidate weight data appear as pending candidates (`_pending` array property) rather than being silently dropped.

Weekday calorie averages use a **trimmed mean** (10% trim) instead of arithmetic mean to resist outlier days that would otherwise inflate estimates.

#### Target engine

`targets/targetEngine.js` generates per-nutrient targets from the profile:

- **Auto targets** — calories set by deficit/surplus over empirical or formula TDEE; protein by g/kg body weight at goal-specific rates; fat with a configurable floor; carbs from remaining calories.
- **Protein basis** — configurable via `goalSettings.proteinBasis`: `auto` (fat loss: lean mass → target weight → current weight), `currentWeight`, `targetWeight`, `leanMass` (requires body-fat%), or `adjustedWeight` (avg of current and target). UI control in the Profile & Goals tab.
- **Manual overrides** — any nutrient can be pinned to a custom value and saved in `goalSettings.manualTargetOverrides`; the engine respects these on every re-run.
- **Macro floors** — fat is always ≥ `fatMinimum` (default 50 g); protein never drops below lean-mass-based minimums for fat-loss goals.
- **DRI micronutrients** — age- and sex-specific Dietary Reference Intakes from `targets/nutritionReferences.js` with Tolerable Upper Intake Level (UL) warnings.

#### Technology

- Plain JavaScript ES modules, Chart.js 4, Font Awesome icons.
- Tailwind-style utility classes are hand-rolled in `styles.css` and shared design tokens come from `public/shared-styles.css` (`--chart-*-hex` for chart colors).
- Firebase SDK loaded via ESM CDN (`gstatic.com/firebasejs/11.x`). Config at `firebaseConfig.js`.
- Vitest test suite (`npm test` from the tracker directory) covers the analysis engine, schema normalization, target engine, MET calculator, weight parser, and nutrient helpers.

**Integration:** The Tools page links to this static app. The tracker has a “← Back to Tools” link in its nav so users can return to the tools catalogue. For developer setup details, see `public/tools/CalorieTracker/README.md`.

### Social Security Benefits Guide

_“Learn how benefits and earnings interact through simulations.”_

This is an interactive guide that explains U.S. Social Security benefits, with some calculators or simulators embedded. It’s a static project located at **public/tools/social-security/** (accessed via /tools/social-security/index.html).

Features: - Provides educational content on Social Security (likely with multiple sections or pages in one HTML). - Includes interactive simulations where users can input values (like future earnings, retirement age) and see results. - Uses Tailwind CSS for styling and Chart.js for any charts/graphs in the simulations. - May have multiple HTML files or just one page with interactive elements.

This tool is largely informational, helping users understand how their earnings and retirement age might affect their benefits. It is self-contained in the static files.

### Social Security Benefits Calculator

_“Visualize the financial impact of different claiming strategies.”_

This is a related tool (also static) found at **public/tools/social-security-calculator/** (accessible via /tools/social-security-calculator/index.html). It appears to be a planner or calculator for Social Security, focusing on comparing different scenarios: - Users can adjust parameters such as retirement age (claiming age), life expectancy, investment return rates, etc. - It then produces charts or graphs showing outcomes for different claiming strategies (for example, claiming at 62 vs 67 vs 70 and how total benefits accumulate over time). - Likely uses Chart.js to plot financial balances over time, possibly highlighting break-even points where one strategy surpasses another.

This tool complements the Social Security guide by providing a more hands-on calculator for planning.

Both Social Security tools are static like the Calorie Tracker, so they are integrated similarly: the Tools page lists them and links to their static content. Each of these pages includes navigation back to the main site.

The Tools section is designed to be **extensible**. Some tools (like Trip Cost) are fully interactive React apps within Next.js, while others (like Calorie Tracker and the Social Security tools) are static standalone apps. The site supports both approaches seamlessly.

When adding a new tool, one decides whether it should be a static project in /public/tools or a React page under /app/tools. Static is simpler for self-contained projects, whereas the React approach is better if you need tight integration with the site or server-side capabilities.

## Trips Section (Travel Logs)

The **Trips** section is where travel-related content lives – for example, travel itineraries, photo journals, or trip blog posts. The main Trips page (/trips, generated by app/trips/page.tsx) lists available trip write-ups or itineraries with a title, description, and link (again similar in style to Games/Tools pages).

Currently it includes:

### Chicago Trip Itinerary

_“An itinerary for a trip to Chicago (Static HTML).”_

This is a detailed visual itinerary for a weekend trip to Chicago. It's a static page located at **public/trips/ChicagoTripItinerary/** with an entry point at /trips/ChicagoTripItinerary/index.html. The page outlines each day's schedule, attractions, and activities, likely in a timeline format.

Some details of this itinerary page: - It uses a timeline or schedule layout to display the plan for each day (morning, afternoon, evening slots with activities). - Activities might be categorized (e.g., Food, Sightseeing, Entertainment) with different colors or icons. - The HTML and CSS include elements for a timeline: possibly using a vertical timeline with times on the left and events on the right. - There might be interactive elements (the page includes Chart.js, possibly to show a visual schedule or budget breakdown). - The design uses Tailwind CSS classes and some custom CSS for layout. For example, it might use a grid for hourly slots and highlight blocks for each activity. - The itinerary could allow toggling views (maybe switching days or showing/hiding certain categories), indicated by some JavaScript logic.

From the user perspective, it’s a nicely formatted travel plan you can scroll through, possibly with images or maps for some entries.

As with games and tools, the Chicago itinerary page includes a link back to the main site (so travelers can navigate back to the Trips overview or home page easily).

In the future, the Trips section could include multiple types of content: - More **interactive itineraries** like the Chicago one, each as a static project under public/trips/&lt;TripName&gt;/. - **Narrative travel logs or photo journals** written in Markdown or MDX and rendered via Next.js. (For example, a story-like blog post about a trip, as opposed to a structured itinerary. These could be stored in /content/trips/ as markdown files and rendered with a dynamic MDX page.)

At the moment, to add a new trip entry, you would create the content (either as static HTML or MDX) and then add a typed entry to `app/lib/productManifest.ts`. The Trips page derives its cards from that manifest. Private or retired itineraries stay out of the catalogue.

The site is already set up to allow adding Markdown content; we just haven’t implemented the automatic MDX integration. It would be relatively straightforward to add if needed (Next.js can be configured with @next/mdx to treat .mdx in app directory as pages, or use next-mdx-remote to load from content/).

## Adding New Content and Sections

One of the goals of this project is to make it easy to extend with new content. Here are guidelines for adding various types of content:

### Add a New Top-Level Section

If you want to introduce a new main category (similar to Games/Tools/Trips — for example, a "Blog" section or "Projects"), you can do so with these steps:

1. **Create the Section Page:** Create a new folder under app/ with the name of your section (e.g., app/blog/). Inside it, add a page.tsx file. This page should serve as the index/listing for that section (for instance, list all blog posts or present an introduction to the section).
2. **Add to Home Navigation:** Open the home page component (app/page.tsx). In the array of call-to-action links (ctaLinks or similar), add an entry for your new section with its href, label, and maybe an icon. This will make it appear as a card on the homepage alongside Games/Tools/Trips.
3. **Routes and Content:** If the section will contain multiple entries (like multiple blog posts or projects), decide how to structure them. You could use static files under public/&lt;sectionName&gt;/ or add subpages in your app/&lt;sectionName&gt;/ directory (for example, dynamic routes or multiple page files).
4. **Consistency:** Use a similar format to existing sections for design consistency. For example, if you add a Blog section, you might want an icon and a gradient style similar to the others. You can copy the styling approach from the other section cards for a uniform look and feel.

After doing this, you’ll have a new section accessible at /&lt;sectionName&gt; and linked from the homepage.

### Add a New Game or Tool (Static)

To add a standalone **game** or **tool** (one that is a separate HTML/JS app):

1. Build the game/tool as a self-contained front-end project (just like Noir Detective, Emeril, Calorie Tracker, etc.).
2. Place its entire folder in the appropriate subdirectory of **public** – for a game, use public/games/, for a tool, use public/tools/. The folder name will be used as the URL path.
3. Ensure the entry point file is named index.html (this is what the URL will load by default).
4. Once the files are in place, update the corresponding listing page in the Next.js app:
5. For a game: add a typed entry to `app/lib/productManifest.ts` with the game's title, description, route (e.g. `/games/your_game_folder/index.html`), lifecycle, sensitivity, back link, and icon key.
6. For a tool: add a typed entry to `app/lib/productManifest.ts` with title, description, and route such as `/tools/your_tool_folder/index.html`.
7. Test the link locally to make sure the static content loads correctly.

After this, the new game/tool will appear on the Games or Tools page, and users can click through to it. Remember to also include a link back to the main site _within the static project_ (as a convenience for navigation).

**Advanced (React-based Tool):** If your tool needs to be a richer React app or tightly integrated, you can create it under the Next.js app structure instead: - Make a new subdirectory under app/tools/ (e.g., app/tools/my-tool/). - Add a page.tsx and any needed components, following the pattern of trip-cost. - This approach is more complex but allows using React, Next.js features, and server-side logic if needed.

### Add a New Trip Log or Blog Post

For travel logs or blog-like content, you have two approaches:

**1\. Static HTML page:** If you want full control over layout and possibly interactivity (maps, custom JS), you can create it like the Chicago itinerary: - Make a new subfolder under public/trips/ (or public/blog/ or whichever section). - Add your index.html and any CSS/JS/images in that folder. - Update app/trips/page.tsx (or the relevant section page) to include it in the listing (title, description, and link to the index.html). - Provide navigation in your HTML page to go back (could be a simple link back to /trips or home).

**2\. Markdown/MDX page:** If the content can be mostly static text and images (like a blog post or a narrative), you can write it in Markdown: - Create a new markdown file in content/trips or content/blog (depending on section). For example, content/trips/2024-italy.md or content/blog/my-post.mdx. - There isn’t an out-of-the-box setup in this project for MDX yet, but you could integrate an MDX plugin. Alternatively, you might manually import the markdown content in a page. - Typically, you’d add a dynamic route page in app/trips/\[slug\]/page.tsx that reads the content file and renders it. Or use a library like next-mdx-remote to load and render the MDX content at build time. - Also update the listing page (app/trips/page.tsx) to include a link to this new entry (e.g., href: /trips/2024-italy if you set up a dynamic route by slug).

Using Markdown would let non-technical users (or just faster editing) to write trip reports or blog posts without dealing with HTML structure. But it requires a bit of setup (parsing MDX). For now, the project leans on static HTML for maximum flexibility in design.

### Organizing & Linking Content

Whenever you add new content, ensure that navigation is in place: - **Listings:** Add it to the relevant section page list (so users can find it). - **Back links:** On the content itself, include a link back to the parent section or home. (In static HTML, this could be a fixed top nav or even a simple “← Back to Trips” link.) - **Home page:** If it's a new main section, update the homepage with a card for it.

Consistency in naming and URL paths is important. For example, use kebab-case or snake_case for folder names in public (the site currently has examples like CalorieTracker with camel-case which works but consistency is nicer). And ensure the href in the Next.js page exactly matches the folder name.

By following these practices, new content will fit seamlessly into the site structure.

## Development Setup (Getting Started)

If you want to run the project locally or work on it:

### 1\. Install Dependencies

Make sure you have Node.js 22+ (see `.nvmrc`/`engines` in `package.json`; `npm@10.9.7` is the pinned `packageManager`). After downloading/cloning this repository, install the NPM packages:

npm install

This will fetch all required dependencies as listed in package.json, including Next.js, React, Tailwind, etc.

### 2\. Run the Development Server

Start the Next.js development server:

npm run dev

This will launch the app on a local server (usually <http://localhost:3000>). Open that URL in your browser to view the site locally. The site will auto-reload as you make changes to the code.

While developing, you can modify the Next.js pages (in /app) and see the updates live thanks to Hot Reload. For changes in static files under /public, you'll typically need to refresh the page where that content is loaded.

### 3\. Firebase Setup (if needed)

Some tools (Trip Cost, Calorie Tracker, and others) use Firebase. For full functionality: - Create a free Firebase project. - Enable Email/Password authentication. - Create a Cloud Firestore database and a Storage bucket. - Deploy `firestore.rules` (the canonical Firestore rule source wired in `firebase.json`) with `npx firebase deploy --only firestore:rules --project <your-project-id>`. `storage.rules` is checked in but deliberately not wired into `firebase.json` — Storage (photo uploads) is deferred; see [the Firebase release runbook](docs/firebase-release.md) before provisioning it. - Update the Firebase configuration in the code (for Trip Cost, in firebaseConfig.ts; for Calorie Tracker, in firebaseConfig.js) with your project's details. - If you don't do this, the site will still run, but those specific tools might not work correctly (or at all).

Run `npm run test:rules` (requires a local Java runtime) to exercise `firestore.rules`/`storage.rules` against the Firebase emulator before deploying a rules change — see `tests/rules/`. The harness explicitly uses the isolated demo project; production CLI commands must select `--project jlb-calorietracker`. See [the Firebase release runbook](docs/firebase-release.md) for live-rule comparison, Storage-to-Firestore IAM, protected migration backups, explicit data-change approval, and compatible client/migration/rules ordering. The AR-03 Firestore rules were deployed to production on 2026-10-20 after the compatible client (#161) shipped; historical submissions self-heal their own side's mirror when opened.

### 4\. Environment Variables

If using any secrets or keys (though in this project, most keys are client-side), you can define them in a .env.local file. For example, if you wanted to store Firebase API keys or an admin email outside of the code, you could set NEXT_PUBLIC_FIREBASE_API_KEY=... in .env.local and adjust the code to read from process.env.NEXT_PUBLIC_FIREBASE_API_KEY. Next.js will expose variables prefixed with NEXT_PUBLIC_ to the client-side.

### 5\. Linting & Formatting

There are NPM scripts for linting. You can run:

npm run lint

to check for code style issues with ESLint. The project uses a mostly default Next.js/React lint configuration.

Formatting (Prettier) can be run or set up in your editor for consistent code style.

## Deployment

The project deploys to **Cloudflare Workers** via the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`), configured in `open-next.config.ts` and `wrangler.jsonc`. This replaced the previously used `@cloudflare/next-on-pages` (Cloudflare Pages) path in AR-01 — that adapter is deprecated/archived and had capped this project's usable Next.js version, blocking security patches.

**Production (since 2026-10-20):** jamesberto.com and www.jamesberto.com are served by the Worker `jamesberto-website` on Cloudflare account `1fe4f24f7aea01cf86064202b557b79f`, as Workers Custom Domains declared in `wrangler.jsonc` `routes` (`custom_domain: true`). Custom Domains own their DNS records, so every deploy reconciles them. The `WORKER_SELF_REFERENCE` service binding points at the same Worker. Preview URL: <https://jamesberto-website.arkkahdarkkahd.workers.dev>. Secrets: `GEMINI_API_KEY`, `GPT_API_KEY`, `TMDB_API_KEY`, `TMDB_READ_ACCESS_TOKEN`, set with `npx wrangler secret put <NAME>`. The non-secret environment registry, branch mapping, and instructions for reading the deployed commit SHA live in [`docs/environments.md`](docs/environments.md).

**Deploys:** Workers Builds deploys from `main` (build command `npm run cf:build`, deploy command `npx opennextjs-cloudflare deploy`; other branches run `npx opennextjs-cloudflare upload` for preview versions). For a manual deploy, run `npm run cf:build && npx opennextjs-cloudflare deploy` from a clean checkout of `main`.

**Previous host:** the Pages project `weekendtrip` was the production host until 2026-10-20. Its custom domains have been removed and its automatic deployments are paused. It is kept, with its last good deployment still at `weekendtrip.pages.dev`, only as a rollback target.

**Rollback:**
- Code: `npx wrangler rollback [version-id]`.
- Hosting, back to Pages:
  1. Delete the Worker custom domains.
  2. Recreate the CNAME records `jamesberto.com` → `weekendtrip.pages.dev` (DNS only) and `www` → `weekendtrip.pages.dev` (proxied).
  3. Re-add both custom domains to Pages `weekendtrip`.

**Exact build/deploy commands:**

- `npm run cf:build` — runs `opennextjs-cloudflare build --dangerouslyUseUnsupportedNextVersion` (Next.js 15 left its 2-year support window on 2026-10-21 and OpenNext refuses to build it without this flag; remove the flag after the Next 16 upgrade); produces `.open-next/worker.js` and `.open-next/assets/`. This is the command Cloudflare's dashboard build step should run (do **not** use `npm run build` alone as the Cloudflare build command — that only produces `.next/`, not a deployable Worker).
- `npm run cf:preview` — builds, then runs `opennextjs-cloudflare preview` (local Workers runtime via `wrangler dev`) for a production-equivalent smoke test before deploying.
- `npm run cf:deploy` — builds, then runs `opennextjs-cloudflare deploy` (`wrangler deploy` under the hood). Requires `wrangler login` or `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` in the environment.

**Required Worker secrets** (set with `npx wrangler secret put <NAME>`, never committed): `GEMINI_API_KEY`, `GPT_API_KEY`, and one of `TMDB_READ_ACCESS_TOKEN` or `TMDB_API_KEY`. See `SECURITY.md` for what each one gates.

**Required `wrangler.jsonc` settings** (already checked in): `compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"]` and a `compatibility_date` on or after `2024-09-23`. Both are required by the OpenNext adapter; do not remove them.

**Rollback:** Cloudflare Workers keeps prior deployments; roll back with `npx wrangler rollback [deployment-id]` (omit the ID to roll back to the immediately preceding deployment), or re-run `npm run cf:deploy` from a known-good commit.

**Post-deploy smoke check:** load `/` and `/trips` (confirm the Japan itinerary is absent — see `SECURITY.md` Known Limitations), then confirm unauthenticated `/api/transcriber/status` returns `200` with `signedIn:false` (key flags `null`) and unauthenticated `POST /api/transcriber/transcribe` returns `401`/`403`. `GET /api/ready` returns only `ready` and `release`; the release value is the deployed commit SHA. Firebase-backed tools (Trip Cost, Conflict Tracker, etc.) should still be able to sign in. Automated coverage: `docs/ci.md` and the `deploy-smoke` workflow (`gh workflow run deploy-smoke.yml -f target=production`).

**CI:** Pull requests and pushes to `main` run the staged checks in `.github/workflows/ci.yml` (see [`docs/ci.md`](docs/ci.md)). James still needs to require the listed check names under branch protection; the workflow alone does not block merges.

Firebase remains entirely client-side; no server-side Firebase config is needed. Ensure Firestore/Storage rules allow the deployed Worker's domain if rules are ever locked to specific referrers.



## Guide for AI and Automated Contributors

This section is meant for any AI bots or coding assistants that might be tasked with extending or maintaining the site. It provides guidelines to ensure they interact with the codebase correctly and maintain consistency.

### Understand the Structure

The site has distinct areas for Next.js pages (/app) versus static content (/public). Determine where your change fits. For example, if asked to create a new interactive page that needs React or server-side rendering, work under /app. If adding a self-contained tool or document, add it under /public and link it appropriately from a page in /app. Refer to the **Project Structure** section above as a map of where things belong.

### Adding a New Section

When creating a new top-level section, remember to do all of the required steps (as detailed in **Adding New Content** above): - Create the section folder and page under app/. - Add the section card/link on the home page (app/page.tsx). - Use a similar format and styling to existing sections for consistency (for example, include an icon from lucide-react, and use the same card layout with hover effects). - If the section will have static files or markdown content, prepare the public/&lt;sectionName&gt;/ or content/&lt;sectionName&gt;/ directories as needed.

Be mindful of the design consistency – new additions should feel like part of the same site.

### Adding Items to a List

If adding a new game/tool/trip entry: - Place the static files in the correct public/ subfolder (if applicable). - Add a typed entry to `app/lib/productManifest.ts` with route, lifecycle, sensitivity, implementation type, owner, back link, external dependencies, and archive status. - Catalogue pages derive from that manifest. - Double-check that the route matches the folder name and index.html of static content. - Keep retired or private items in the manifest with `catalogue: false` so CI can assert they stay unpublished.

After adding, test the link to ensure it loads the intended content.

### Maintain Navigation

If an AI or script creates a new HTML page (e.g., a new game or trip itinerary in public), it **must** include a navigation link back to the main site. A simple example is adding at the top of the HTML: &lt;a href="/"&gt;← Back to Home&lt;/a&gt; or a link back to the section (like /games or /trips). Look at existing static pages for examples (they usually have a “Back” link or home icon).

This ensures users don’t get stuck on a standalone page with no way to navigate the rest of the site. It also helps search engines crawl back to the main site.

### Coding Style and Consistency

Adhere to the conventions used in this codebase: - **TypeScript & React:** Use TypeScript for any new React components or Next.js pages. Follow patterns from existing components (functional components with hooks, context usage, etc.). - **“use client” directive:** If you create a new interactive component or page in the Next.js App Router, add 'use client'; at the top if it needs to run on the client (many of our pages like the listing pages are client components due to use of dynamic data/icons). - **Tailwind CSS:** Use Tailwind classes for styling in JSX, consistent with the rest of the site’s look. We have a dark theme enabled (data-theme="dark" on &lt;html&gt; maybe) and use lots of utility classes for spacing, colors, typography. Try to reuse classes and follow the design system (see the Style Guide page for reference on colors, font sizes, etc.). - **File Naming:** Name files and components clearly. Use PascalCase for React components (e.g., NewTool.tsx) and lowercase for page file names or directories. Keep naming consistent (avoid using completely different naming schemes for similar things).

Before committing changes, it’s good to run the dev server and the linter to catch any issues.

### Testing Changes

After making changes (especially via automation), verify that: - The site builds without errors (npm run build). - The development server runs and the key pages load without runtime errors. - The new content is accessible via the intended path and looks/behaves as expected. - No existing functionality is broken (e.g., check the homepage, navigation links, and an existing game/tool page).

Run available automated tests. CalorieTracker has a Vitest suite (`cd public/tools/CalorieTracker && npm test`); Date Night Roulette has Vitest coverage under `app/tools/date-night/__tests__/`. For Next.js app changes, run `npm run lint` and `npm run build`.

In essence, any AI agent should mimic the patterns already present in the repository. For example, if tasked to "add a new calculator tool," the bot should either create it as a static tool under public/tools/ with an entry in app/tools/page.tsx, or if more complex, scaffold a new React-based tool under app/tools/new-tool/ similar to how **Trip Cost** is structured. When uncertain, it helps to search within the repository for examples (such as how "CalorieTracker" or "trip-cost" are implemented) and mirror those approaches.

### Keep Documentation Up-to-Date

Whenever changes or additions are made to the codebase, make sure to update this README accordingly. Whether it's a human developer or an AI assistant making the changes, the documentation should reflect the new state of the project. This practice keeps the project easy to understand and maintain for everyone.


> Firestore Security Rules source of truth: `firestore.rules` (repo root). Keep docs referencing this file rather than embedding duplicate rule blocks.
