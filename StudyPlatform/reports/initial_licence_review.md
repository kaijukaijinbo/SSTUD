# Initial Licence Screening

**Date:** 2026-12-31  
**Status:** Initial framework-level screen only; not legal advice and not a complete bill of materials.

| Component / project | Published licence indication | Consequence for evaluation |
|---|---|---|
| Flutter framework | BSD 3-Clause; engine and packages have their own licence inventory | Permissive framework; audit all included engine and pub.dev dependencies per release |
| Compose Multiplatform | Apache License 2.0 in upstream repository | Permissive; inspect Kotlin compiler, Gradle plugins and each transitive dependency |
| Tauri | MIT and Apache-2.0 licensing is declared in upstream metadata | Permissive core; audit official/community plugins and all npm/crate dependencies individually |
| Avalonia framework | MIT | Permissive framework; professional tooling has separate commercial/community licensing conditions |
| Qt | Dual-licensed under commercial and open-source terms | Module-by-module LGPL/GPL/commercial obligations require careful review before adoption/distribution |
| SQLite core | Public domain | Core SQLite library itself has no licence requirement; extensions/wrappers have separate licences |
| Anki application source | GNU AGPL-3.0-or-later, with listed exceptions | Do not copy/reuse Anki application code without deliberate licence compatibility review. Parsing/interchanging package data is a separate engineering/legal question from code reuse. |
| FSRS Rust implementation | BSD-3-Clause repository metadata | Candidate scheduler library; confirm release version, bindings and transitive dependencies before inclusion |

## Decision / safety boundary

No Anki source code is copied into this project. The compatibility plan is to inspect official package semantics and implement a separately tested importer/exporter unless a future legal and technical review approves reuse. This is not a conclusion about every possible copyright or format-related issue; obtain qualified legal review before distribution if the application incorporates third-party code or package-format implementation details with licensing uncertainty.

## References

- [Flutter licensing FAQ](https://docs.flutter.dev/resources/faq)
- [Compose Multiplatform LICENSE](https://github.com/JetBrains/compose-multiplatform/blob/master/LICENSE.txt)
- [Tauri SPDX metadata](https://github.com/tauri-apps/tauri/blob/dev/LICENSE.spdx)
- [Avalonia licence](https://github.com/AvaloniaUI/Avalonia/blob/main/licence.md)
- [Qt FAQ](https://www.qt.io/faq)
- [SQLite public-domain statement](https://www.sqlite.org/copyright.html)
- [Anki LICENSE](https://github.com/ankitects/anki/blob/main/LICENSE)
- [FSRS Rust repository](https://github.com/open-spaced-repetition/fsrs-rs)
