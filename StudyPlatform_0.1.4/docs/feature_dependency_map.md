# Feature Dependency Map

The application is sequenced around data integrity and the learning loop. Later features depend on the stable identifiers and interfaces established earlier.

```mermaid
flowchart TD
  A[Requirements and platform research] --> B[Technology prototypes and selection]
  B --> C[Architecture and versioned domain model]
  C --> I[Unicode, language metadata and i18n contracts]
  I --> D[Local persistence, migrations and logging]
  I --> E[Language-aware content and field direction]
  D --> E[Content model: collections, decks, notes, fields]
  E --> F[Learning objectives]
  I --> H[Language-aware input, rendering and evaluation]
  F --> G[Activity contract and template validation]
  G --> H[Initial activity types]
  H --> I[Answer evaluation and feedback]
  I --> J[Immutable attempt ledger]
  J --> K[Independent skill evidence]
  K --> L[Scheduler adapter and review queues]
  D --> M[Managed media and checksums]
  E --> M
  D --> N[Anki package inspection and transactional migration]
  E --> N
  M --> N
  D --> O[Native backup and verified restore]
  M --> O
  J --> P[Change journal and idempotency]
  E --> P
  M --> P
  P --> Q[Sync API, device identity and checkpoints]
  Q --> R[Conflict detection/resolution]
  R --> S[Multi-device verification]
  G --> T[Extension permissions and sandboxing]
  T --> U[Advanced activities and integrations]
  C --> V[Platform adapters]
  V --> W[Six-platform builds and accessibility verification]
  H --> X[Regression and performance harness]
  L --> X
  N --> X
  S --> X
  W --> X
  X --> Y[Release candidate and hardening]
```

## Sequencing constraints

- Do not build scheduling around card presentation; scheduler consumes classified learning evidence tied to objectives and skills.
- Do not add sync before stable IDs, local transactions, a change journal and deletion semantics exist.
- Do not implement Anki import by mutating the live collection during archive inspection.
- Do not treat media as an absolute path embedded in a note; use managed media records and integrity hashes.
- Do not run imported executable templates in the main application trust domain.
- Do not promise six-platform release until target-specific builds, persistence, media, accessibility and packaging have been tested.


## Multilingual dependency constraints

- Define language tags, direction metadata and Unicode-preservation rules before finalising the note/content schema.
- Add UI translation resources and fallback/plural/locale infrastructure before the production navigation and settings UI are written.
- Per-field language metadata must be available to editors, activity renderers, evaluators, search and audio adapters.
- Language-aware evaluation must preserve source and learner input; derived comparison forms are policy outputs, not stored replacements.
- IME, bidirectional rendering, font coverage and grapheme-safe editing require native UI/device tests; database-only tests cannot satisfy them.
- Search must select a per-language analyzer/segmentation policy where needed. Do not rely on SQLite's default tokenizer as a universal linguistic analyzer.
- TTS/ASR adapters must expose a verified language/locale capability matrix and remain optional to offline study.
