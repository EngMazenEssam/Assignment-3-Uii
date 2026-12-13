
# Waypoint - Smart Trip & Itinerary Planner

A React-based trip planner that helps users organize daily activities, manage trip budgets, and keep their itinerary available offline.

## Requirements

- Node.js
- npm

## Installation

Clone the repository:

```bash
git clone https://github.com/EngMazenEssam/Assignment-3-Uii.git
```

Open the project directory:

```bash
cd Assignment-3-Uii/smart-trip-planner
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Available Scripts

- `npm run dev`: Start the development server.
- `npm run build`: Create a production build.
- `npm run lint`: Check the project using ESLint.
- `npm run preview`: Preview the production build.

## Architecture

The application is organized into components, context, mocks, services, and utilities.

The main App component manages the workspace and connects the different UI components. It uses Header for trip information, Toolbar for searching and preferences, and ItineraryBoard for displaying day columns.

TripProvider manages the global application state using React Context and useReducer. All trip modifications are handled through reducer actions. This keeps state updates centralized and predictable.

The application stores trip information in localStorage. This allows users to reopen the application and continue working with their previous itinerary, even when the network is unavailable.

## State and URL Synchronization

Search queries and category filters are managed using local React state. The active filters are synchronized with URLSearchParams, allowing users to refresh or share a filtered itinerary.

Theme and display currency preferences are also managed locally and persisted in localStorage.

## Optimistic Updates and Synchronization

Changes are first reflected in the local interface. The application then sends the updated trip to the API service.

Mock Service Worker intercepts API requests during development and simulates network latency, server errors, and version conflicts.

When a server error occurs, the application restores the last confirmed state and displays an error notification.

Version conflicts are handled through ConflictModal, allowing users to keep their local version or use the server version.

Offline changes are queued and synchronized when the browser reconnects. A periodic background synchronization also checks for pending updates.

## Performance Optimizations

ActivityCard uses React.memo to reduce unnecessary component rendering.

Long activity lists use custom windowing logic when a day contains more than 30 activities. The application also supports generating a test itinerary containing more than 500 activities.

ActivityDetailModal and ConflictModal are loaded using React.lazy and Suspense to support code splitting.

## Accessibility

The application includes semantic HTML, descriptive labels, dialog roles, live status announcements, and keyboard shortcuts.

Automated accessibility results are available in the docs directory.

## Testing and Evidence

The docs directory contains the accessibility report, build evidence, and performance testing files.

Run the following commands before submission:

```bash
npm run lint
npm run build
```
