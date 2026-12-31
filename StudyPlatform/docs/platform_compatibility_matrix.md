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

## Research evidence for shortlisted frameworks

| Framework | Windows | macOS | Linux | Android | iOS | Web | Current research note |
|---|---|---|---|---|---|---|---|
| Flutter | Documented | Documented | Documented | Documented | Documented | Documented | Official Flutter docs describe mobile, desktop and web targets; exact OS minimums and plugin support must be pinned for chosen SDK release. |
| Compose Multiplatform | Stable | Stable | Stable | Stable | Stable | Beta (Wasm) | Official compatibility docs list Windows 10+, macOS 13 arm64, Ubuntu 20.04+, Android 5+ and iOS 14+ for the referenced 1.13 line; web requires WasmGC-capable browsers and is Beta. |
| Tauri 2 + web frontend | Desktop target | Desktop target | Desktop target | Mobile target | Mobile target | Separate frontend web deployment | Official Tauri site states desktop and mobile; official plugins declare platform support individually and may be partial/none on mobile. Web is the frontend's normal browser deployment, not a Tauri shell. |
| React Native / Expo | RN Windows partner project | RN macOS partner project | Community ecosystem (e.g. Skia), not a primary Expo target | Native | Native | React Native Web / Expo | Strong native mobile + web path; Windows/macOS/Linux are not one uniform first-party Expo platform. RN Windows has its own support policy and toolchain. |
| Avalonia | Tiered | Tiered | Tiered | Tiered | Tiered | WebAssembly | Official docs list all six categories but explicitly use Tier 1/2/3 support levels; verify current per-platform tier before committing. Mobile target requires .NET 10 or later per current docs. |
| .NET MAUI | Yes | Mac Catalyst | No | Yes | Yes | No general browser app target | Current Microsoft docs list Android, iOS, macOS via Mac Catalyst and Windows; iOS/macOS builds require a Mac host. |
| Qt / C++ | Strong candidate | Strong candidate | Strong candidate | Candidate | Candidate | WebAssembly target requires evaluation | Broad reach, but UI/platform adaptation and licensing/distribution obligations require prototype and legal review. |
| Electron / TypeScript | Yes | Yes | Yes | No native mobile target | No native mobile target | Web technologies | Good desktop-only candidate; excluded as sole framework because it does not satisfy mobile app requirement. |
| SwiftUI / Swift | No | Yes | No | No | Yes | No | Strong Apple-native UI candidate only; would require separate implementations/platform strategy elsewhere. |

**Important:** This is a framework capability/research table, not a claim that StudyPlatform has been built or tested on any platform. Actual product support remains unverified.
