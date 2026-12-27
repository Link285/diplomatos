# DiplomatOS — Reconstructed Edition

**This is a reconstruction from the project conversation.** The original development workspace and source history were unavailable. This repository contains a new, independent implementation. It has no production service integration.

## Run locally

Requires Node.js 22 or later. Run `npm start` and open http://127.0.0.1:3000. Run `npm test` for server and asset checks. No dependency installation or environment file is required.

## Vercel Preview

The reconstruction is a static browser app with hash routes. The Node HTTP server is a local development entry point. The repository's `vercel.json` selects the static preset (`framework: null`) for builds from this source tree, retains `npm ci` and `npm run build`, and serves `dist/`. The build copies only the assets in the local server's public allowlist. It requires only Node.js and adds no package dependencies. Keep the Vercel root directory at the repository root.

Run `npm run build` locally to generate the same files. The static host needs no SPA rewrite because browser routes such as `/#settings` request `/`. Workspace data is browser-local and specific to each origin, so Preview and production use separate local storage.

## Included

- English and Taiwanese Traditional Chinese interface, local display name, appearance settings, four customizable phone navigation shortcuts, and a recreated navy globe icon.
- Browser-local conference workspaces, country and committee selection, and a preparation checklist.
- Searchable selection of the 193 UN Member States with explicit roster save.
- Personal draft autosave, a separate browser-local Shared DR area, text download, and deterministic checks for duplicate numbered lines and long lines.
- Editable POI notes, speech display, and a stage countdown.
- A browser-local team notes view, a manually maintained Discover list with source URLs, and a brief MUN guide.

Workspace and account preferences are stored in this browser's local storage. Use the same origin and browser profile to reopen them. Clearing site data removes the local records. The app has no shared identity or cross-device access control. Use it for local practice data.

## Parts that could not be restored

- Original Next.js, Supabase, Vercel, and database source, configuration, commit history, and existing records.
- Account login, roles, team invitations, private Team Chat, and workspace membership permissions.
- Real-time Shared DR synchronization and presence, document version history, offline recovery, and cross-device stage pairing.
- AI provider routing, Mac Ollama backup, admin diagnostics, AI-generated drafts or reviews, and source-aware analysis.
- Verified conference dataset and scheduled discovery, full procedural library, import tools, voting and amendment workflows, and original desktop and Android installers.
- Exact original visuals and install behavior. The web manifest and browser icon are supplied. Native home-screen icon rendering was not verified.

This edition does not write to or use the live DiplomatOS site or its database. No secrets or environment files are included.
