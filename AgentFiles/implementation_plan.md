# Porting PHPMyAdmin to Native Linux App (Tauri)

## Goal Description
The goal is to transform the existing web-based PHPMyAdmin application into a standalone, native application for Linux (with future support for Windows/MacOS). The app must be fully portable (bundled PHP), support native settings without modifying PMA source, and allow auto-updates.

## Technology Choice: Tauri (Rust)
- **Architecture**:
    - **Sidecar**: Bundled static PHP binary (no system dependency).
    - **Frontend**: A minimal HTML/JS layer (`src-ui`) for Settings and Splash screen.
    - **Main View**: The PHPMyAdmin interface served via the background PHP sidecar.

## User Review Required
> [!IMPORTANT]
> **Bundled PHP**: I will download a static PHP binary for Linux x86_64. This increases the app size but ensures it runs on any Linux distro without dependencies.

## Proposed Changes

### 1. Bundled PHP (Sidecar)
#### [NEW] [scripts/download_php.js](file:///run/media/ahtesham/BWS/PHP_MyAdmin/scripts/download_php.js)
- Script to download a static PHP CLI binary (e.g., from `static-php-cli` or `dixyes/lphp`).
- Place it in `src-tauri/bin/php-linux-x86_64`.

#### [MODIFY] [src-tauri/tauri.conf.json](file:///run/media/ahtesham/BWS/PHP_MyAdmin/src-tauri/tauri.conf.json)
- Configure `bundle.externalBin` to include the `php` binary.
- Change `frontendDist` to point to `../src-ui`.
- Change `app.windows[0].url` (Main Window) to `http://127.0.0.1:8080`.

#### [MODIFY] [src-tauri/src/main.rs](file:///run/media/ahtesham/BWS/PHP_MyAdmin/src-tauri/src/main.rs)
- Use `tauri::command::Sidecar` to spawn the bundled PHP instead of system `php`.

### 2. UI Refactoring
#### [NEW] [src-ui/settings.html](file:///run/media/ahtesham/BWS/PHP_MyAdmin/src-ui/settings.html)
- Move the settings HTML here.
- Remove `phpMyAdmin/settings.html`.

#### [MODIFY] [scripts/update_phpmyadmin.js](file:///run/media/ahtesham/BWS/PHP_MyAdmin/scripts/update_phpmyadmin.js)
- Ensure it does *not* look for or preserve `settings.html` inside PMA, keeping PMA pure.

### 3. Settings Logic
- `main.rs` will serve settings via `WebviewUrl::App("settings.html")`.
- Since `frontendDist` is now `src-ui`, `settings.html` will be bundled and served by Tauri custom protocol, not PHP. This is much cleaner.

## Verification Plan
1. Run `npm run download-php`.
2. Run `npm run tauri dev`.
3. Verify App launches and uses the *bundled* PHP (check process list or logic).
4. Verify Settings window opens and saves correctly.
