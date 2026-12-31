# Platform Compatibility Matrix

## Product targets

| Target | Product requirement | UI expectations | Data/storage concerns | Verification required |
|---|---|---|---|---|
| Windows | Required | Keyboard/mouse, window resize, accessible desktop layouts, file dialogs | AppData/profile paths, SQLite, OS credential store | Windows 10/11 build, install/update, backup/restore, media, keyboard and scaling |
| macOS | Required | Native-feeling menus, keyboard shortcuts, trackpad, multiple windows where useful | Application Support paths, sandbox/file permissions, Keychain | Signed/notarised packaging where applicable, Apple Silicon and Intel policy, native integration |
| Linux | Required | Desktop conventions, keyboard/mouse, scaling | XDG paths, distro packaging, audio/media library variability | At least one supported distro baseline; package/install and media tests |
| Android | Required | Touch-first, lifecycle interruption, permissions, background constraints | App-private storage, scoped media access, backup policy, local database | Physical device/emulator, rotation, process death, offline, audio and import/export |
| iOS | Required | Touch-first, system navigation, background limits, file picker/share sheet | App sandbox, Files integration, Keychain, background task limits | Real iPhone/iPad where possible, Xcode build/signing, process lifecycle, files and audio |
| Web | Required | Responsive browser layouts, keyboard, touch, assistive technology | IndexedDB/OPFS or another browser-compatible persistence adapter; storage quota and origin rules | Current Chromium/Firefox/Safari, offline reload, browser storage persistence, export/import, PWA constraints |

## Multilingual and internationalisation verification

The same synthetic fixture set must be exercised on every candidate UI target, but storage tests do not satisfy rendering/input acceptance. Verify each dimension independently:

| Dimension | Required test cases | What a pass does not prove |
|---|---|---|
| Font/rendering | Latin diacritics, Japanese mixed kanji/kana, Simplified/Traditional Chinese, Hangul, Arabic/Hebrew, Cyrillic, Devanagari, Thai, Greek, emoji | Does not prove correct IME composition or text selection |
| Direction | RTL field, LTR field, auto-direction field, mixed Arabic/Hebrew + Latin identifiers and numbers | Does not prove full RTL application navigation/layout |
| Input | Japanese IME candidate selection, Chinese IME, Korean composition, Indic combining marks, Arabic/Hebrew input, clipboard and cursor movement | Does not prove answer evaluation is linguistically correct |
| Accessibility | Screen-reader language/direction, accessible names, text scaling, focus order | Does not prove translation completeness |
| Locale UI | Language switch, fallback, plural forms, date/number formatting and sorting | Does not prove content is multilingual |
| Content storage | Per-field BCP 47 tag, direction and immutable source text across backup/restore | Does not prove rendered output |

All six platform rows above remain product targets. Candidate framework documentation is not product verification.

## Research evidence for shortlisted frameworks

| Framework | Windows | macOS | Linux | Android | iOS | Web | Current research note |
|---|---|---|---|---|---|---|---|
| Flutter | Documented | Documented | Documented | Documented | Documented | Documented | Flutter 3.50 documentation currently lists supported mobile, desktop and web versions, architectures and CI-tested subsets. iOS/Android/Windows/macOS/Linux/browser minimums are version-specific; Intel Mac support is being phased out. Verify each plugin and the actual build target. Flutter also documents an app-localisation workflow, but this does not validate every required RTL/IME workflow. |
| Compose Multiplatform | Stable | Stable | Stable | Stable | Stable | Beta (Wasm) | Compose Multiplatform 1.13.0 lists Android 5/API 21, iOS 14, macOS 13 arm64, Windows 10 x64/ARM64, Ubuntu 20.04 x64/ARM64 and WasmGC-capable browsers; the documentation/FAQ marks web Beta while Android, iOS and desktop are Stable. All releases are 64-bit only. |
| Tauri 2 + web frontend | Desktop target | Desktop target | Desktop target | Mobile target | Mobile target | Separate frontend web deployment | Tauri plugins declare support by platform as full, partial or none; desktop availability must not be assumed to imply mobile parity. A web deployment is the frontend deployed as a browser app, not a Tauri shell. Audit every used plugin and consider Kotlin/Swift native plugin implementations. |
| React Native / Expo | RN Windows partner project | RN macOS partner project | Community ecosystem (e.g. Skia), not a primary Expo target | Native | Native | React Native Web / Expo | Strong native mobile + web path; Windows/macOS/Linux are not one uniform first-party Expo platform. RN Windows has its own support policy and toolchain. |
| Avalonia | Tiered | Tiered | Tiered | Tiered | Tiered | WebAssembly | Avalonia documentation lists Windows, macOS, Linux, iOS, Android and WebAssembly but explicitly divides platform/version support into Tier 1/2/3. Current docs require .NET 10 for mobile, .NET 8+ for desktop/WebAssembly. Read current OS-version tables and tier assignment for the exact release. |
| .NET MAUI | Yes | Mac Catalyst | No | Yes | Yes | No general browser app target | Current Microsoft docs list Android, iOS, macOS via Mac Catalyst and Windows; iOS/macOS builds require a Mac host. |
| Qt / C++ | Strong candidate | Strong candidate | Strong candidate | Candidate | Candidate | WebAssembly target requires evaluation | Broad reach, but UI/platform adaptation and licensing/distribution obligations require prototype and legal review. |
| Electron / TypeScript | Yes | Yes | Yes | No native mobile target | No native mobile target | Web technologies | Good desktop-only candidate; excluded as sole framework because it does not satisfy mobile app requirement. |
| SwiftUI / Swift | No | Yes | No | No | Yes | No | Strong Apple-native UI candidate only; would require separate implementations/platform strategy elsewhere. |

**Important:** This is a framework capability/research table, not a claim that StudyPlatform has been built or tested on any platform. Actual product support remains unverified.


### Dated documentation snapshot — accessed 2026-12-31

- Flutter: as of Flutter 3.50 docs, Android support starts at API 24, iOS 15, Windows 10, macOS 12, Debian 10 / Ubuntu 20.04 LTS; browser support is enumerated separately and WebAssembly has browser/version conditions. macOS Intel is being phased out. Source: https://docs.flutter.dev/reference/supported-platforms
- Flutter UI localisation workflow: https://docs.flutter.dev/ui/internationalization
- Compose Multiplatform 1.13.0: Android API 21, iOS 14, macOS 13 arm64, Windows 10 x64/ARM64, Ubuntu 20.04 x64/ARM64 and WasmGC browsers. Web is Beta; Android/iOS/desktop are Stable. Source: https://kotlinlang.org/docs/multiplatform/compose-compatibility-and-versioning.html and https://kotlinlang.org/docs/multiplatform/faq.html
- Tauri: plugin authors state per-platform support as `full`, `partial` or `none`. Source: https://v2.tauri.app/develop/plugins/
- Avalonia: current platform guide identifies three support tiers, exact OS/version bands and .NET 10 mobile requirements. Source: https://docs.avaloniaui.net/docs/supported-platforms

This table remains a documentation screen, not a native build or app smoke test. The full candidate evaluation must additionally inspect ICU/Unicode behaviour, text direction, IME, screen readers, fonts and storage adapters.


## Experimental browser reference coverage — not product platform verification

| Environment/check | Evidence | Status | Boundary |
|---|---|---|---|
| Linux x86-64 / Node.js 22.16.0 | TypeScript build and 11 pure-domain/catalogue tests | Passed | Does not execute browser UI or IndexedDB |
| Local HTTP static serving | 8 HTML/JS/CSS/JSON resources returned HTTP 200 | Passed | Asset delivery only |
| Chromium 144 headless / Xvfb / D-Bus launch | Navigation timed out before DOM output | Failed to execute | No runtime result |
| Windows/macOS/Linux native desktop | No native framework build | Unverified | Browser experiment is not a native shell |
| Android/iOS | No device/emulator build | Unverified | No mobile browser or native testing |
| Web browser DOM/IndexedDB | Authored in-browser self-test (`?test=1`) | Unverified | Requires a working browser runtime |

The browser prototype currently supplies English, Japanese and Arabic UI catalogues only. Its content fixture is broader, but fixture coverage is not equivalent to verified rendering/input support.
