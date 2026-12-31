# Stage 00 — Requirements Reconstruction Report

**Date:** 2026-12-31  
**Input:** `Pasted text.txt` — Master Project Specification, 2,320 lines  
**Status:** <span style="color:green">Complete</span> for requirements reconstruction; product implementation has not started.

## 1. Executive summary

The master specification defines a cross-platform learning and assessment platform intended to replace Anki while expanding beyond conventional flashcards. The core architectural insight is that notes/content, learning objectives, activities, attempts, skill evidence and scheduling must be separate concepts. Offline study, data integrity, safe migration, media management and sync conflict handling are product-level requirements.

Stage 0 translated the specification into a product requirements document, functional and non-functional requirement matrices, platform matrix, dependency map, milestone plan and risk register. No technology decision was made in this stage.

## 2. Stage objectives

- Reconstruct functional and non-functional scope.
- Identify six target platforms and actual platform-specific expectations.
- Make data integrity, privacy and offline operation explicit.
- Identify architectural dependencies and safe delivery sequence.
- Establish testable acceptance evidence.

## 3. Methodology

The full supplied text was inspected, including the concluding acceptance criteria and autonomous operating instructions. The retrieved file content was used to verify broad and late-stage requirements. Requirements were assigned stable IDs so later tests and reports can trace back to the product baseline.

Priority classification:
- **Required:** part of the final product acceptance criteria or necessary foundation.
- **Later:** explicitly deferred activity/integration/customisation expansion, but retained in product scope.

No missing requirement was silently replaced with a generic flashcard-app assumption.

## 4. Work completed

| Deliverable | Location | Result |
|---|---|---|
| Product requirements | `docs/product_requirements.md` | Created |
| Functional requirements matrix | `docs/functional_requirements_matrix.md` | Created; FR-001 to FR-034 |
| Non-functional requirements matrix | `docs/non_functional_requirements_matrix.md` | Created; NFR-001 to NFR-024 |
| Platform compatibility matrix | `docs/platform_compatibility_matrix.md` | Created for six target environments |
| Feature dependency map | `docs/feature_dependency_map.md` | Created with Mermaid dependency graph |
| Milestone plan | `docs/milestone_plan.md` | Created for stages 0-15 |
| Risk register | `reports/risk_register.md` | Created; 16 initial risks |

## 5. Reconstructed architecture requirements

The storage hierarchy may evolve, but the conceptual separation is mandatory:

`Collection → Deck → Note → Learning Objectives → Content Fields → Activities → Attempts → Review Records`

Important consequences:

- One note may have multiple learning objectives.
- One objective may be assessed by multiple activity types.
- Regenerating an activity does not delete unrelated activities or attempts.
- Attempt records need provenance and evaluation metadata.
- A correct recognition answer is not equivalent to independent recall or productive ability.
- Scheduling consumes classified evidence and remains independent of activity presentation.
- Sync begins only after stable IDs, revision/change tracking, tombstones and idempotency are designed.

## 6. Highest-priority quality and integrity requirements

1. Preserve user content, attempts, schedule and media under import, update, sync and restore.
2. Commit multi-record operations transactionally.
3. Make local studying work without a network.
4. Never silently overwrite conflicts.
5. Keep raw response and evaluation provenance when assessment affects scheduling.
6. Preserve Anki source information where exact template reproduction is impossible.
7. Do not run imported code with unrestricted permissions.
8. Do not claim platform support without target-specific verification.

## 7. Acceptance criteria established

The functional matrix specifies concrete evidence for each requirement. The initial milestone acceptance baseline is:

- Notes and objectives are independently addressable.
- Activity execution and scoring are separate services/interfaces.
- Attempt history is durable and auditable.
- Local collection operations work offline.
- A failed import leaves an existing collection unchanged.
- A native backup can be restored into a clean profile.
- Sync operations can be safely retried and conflicts preserve both versions.
- Each target platform is separately built and tested.
- Extensions/templates are validated and permission-bounded.

These are target acceptance criteria, not test results from a current application.

## 8. Alternatives considered

At the requirements level, alternatives include a card-centric data model versus the objective/activity model, cloud-first versus offline-first operation, direct database-file copy versus application-level sync, last-write-wins versus conflict preservation, and unrestricted executable templates versus declarative constrained templates. The supplied objective and data-integrity rules resolve these: use the flexible objective/activity model, offline-first local persistence, application-level sync, conflict preservation and constrained extensions.

## 9. Experimental results

No app performance experiment belongs to Stage 0. No application was present to benchmark. This is explicitly recorded rather than inventing results.

## 10. Problems discovered / constraints

- The source specifies many target platforms but no first-release priority or device baseline. The product target therefore remains all six; first prototypes will use available host platforms and platform CI/device targets for the remainder.
- The source does not specify an account model, sync hosting provider, cost target or release distribution model. These remain architectural variables, not blockers to the local-first prototype.
- Speaking, handwriting, adaptive assessment, AI-assisted evaluation and diagram interaction need distinct validated evaluators; no capability should be claimed complete before its evaluation path is tested.

## 11. Corrections and improvements

The initial scope has been converted into traceable requirements and dependency ordering. The requirements make explicit that activities are not the primary learning object and that scheduling uses skill-specific evidence.

## 12. Regression assessment

Not applicable: no existing application or source files were supplied or modified.

## 13. Test results

| Test | Result | Evidence |
|---|---|---|
| Full source final-section review | Passed | Final sections 53-57 inspected |
| Requirements matrix cross-check | Passed as documentation review | FR-001 to FR-034 |
| Six-platform target audit | Passed as documentation review | Windows, macOS, Linux, Android, iOS, web explicitly covered |
| Product implementation tests | Not applicable | No application code exists in the supplied workspace |

## 14. Unverified areas

All application behaviours remain unverified because no application source or runnable build was supplied. Exact first-release feature priorities, sync provider and target OS minimums remain open engineering decisions.

## 15. Decisions made

- Maintain content/objective/activity/attempt/scheduling separation.
- Treat offline-first and migration safety as foundational requirements.
- Do not make a final technology selection during requirements reconstruction.
- Use testable requirement IDs and preserve the three completion levels in the master specification.

## 16. Remaining work

Stage 1 research must complete source/licence review and shortlist the strongest frameworks. Stage 2 must build equivalent vertical-slice prototypes and Stage 3 must conduct measured comparative testing.

## 17. Stage completion assessment

**Stage 0: COMPLETE.** All required Stage 0 documentation deliverables have been created. This status applies only to requirements reconstruction, not implementation of product features.

## 18. Next stage

Complete technology research, prepare prototype finalists and execute Stage 2 functional vertical slices. The final stack remains unselected until those experiments are available.
