# ADR-0001: Defer Final Application Stack Selection Until Comparative Prototypes

- **Date:** 2026-12-31
- **Status:** Accepted (process decision; not a production technology selection)

## Context

The product targets Windows, macOS, Linux, Android, iOS and web, with offline-first storage, complex media, Anki migration, activity extensibility, accessibility and synchronisation. Several frameworks publish broad platform lists, but the relevant features and plugin coverage differ. The specification explicitly requires equivalent prototypes and controlled comparison before choosing a winner.

## Alternatives

1. Select Flutter immediately based on its six-platform framework target list.
2. Select Kotlin Multiplatform/Compose based on shared code and native integration.
3. Select TypeScript + Tauri 2 + Rust based on desktop/mobile shells and shared web UI.
4. Select C# + Avalonia based on broad target list and tiered support.
5. Select a different or hybrid stack after measured prototype results.

## Decision

Do not select the production stack yet. Advance the four candidates in options 1-4 to Stage 2 vertical-slice prototypes. Keep React Native/Expo and Qt as challengers if prototype evidence warrants.

## Reasons

- A platform list does not establish feature parity for offline storage, media, audio, packaging, accessibility or plugins.
- Browser persistence is a distinct technical problem from native SQLite persistence.
- Shared business logic and shared UI have different maturity across candidates.
- The actual app workload is a better basis than unrelated benchmark articles or a single isolated metric.

## Consequences

- Stage 2 prototype effort is required before architecture lock-in.
- No production source tree or dependency lockfile should be created around one candidate yet.
- Prototype results must retain losing candidates and raw measurements.

## Reconsideration conditions

Revisit this decision after all shortlisted vertical slices pass essential requirements and repeatable performance, reliability, media, portability and build-cost comparisons are available.
