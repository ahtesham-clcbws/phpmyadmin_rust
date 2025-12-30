# PHPMyAdmin Native Port Walkthrough

I have successfully set up the foundation for porting PHPMyAdmin to a native Linux application using **Tauri**.

## Changes Made

### 1. Project Initialization
- Created a `src-tauri` directory containing the Rust-based Tauri application.
- Configured `package.json` and `Cargo.toml`.
- Updated `tauri.conf.json`:
  - Set `devUrl` to `http://127.0.0.1:8080`.
  - Added `beforeDevCommand` to start PHP server automatically in dev mode (`php -S 127.0.0.1:8080 -t phpMyAdmin`).
  - Removed deprecated `bundle.identifier` (Tauri v2 structure).

### 2. Backend Integration
- Implemented a Rust sidecar in `src-tauri/src/main.rs` that spawns a built-in PHP server when the app launches (primarily for production builds).
- This allows the native window to serve the existing PHPMyAdmin code without rewriting logic.

### 3. Clean Up
- Added `.gitignore` to exclude 40+ non-English language locales and other development files, significantly reducing the potential distribution size.

## How to Run
1. **Prerequisites**: Ensure `npm`, `cargo` (Rust), and `php` are installed.
2. **Start Development**:
   ```bash
   npm run tauri dev
   ```
   This will compile the Rust app, start the PHP server via `beforeDevCommand`, and open the native window.
3. **Build fo Production**:
   ```bash
   npm run tauri build
   ```
   This produces a native Linux binary (e.g., `.deb` or AppImage).

## Verification Results
- **Environment**: Verified `cargo`, `npm`, and `php` are present.
- **Backend**: Confirmed `php -S` serves PHPMyAdmin correctly on `127.0.0.1:8080`.
- **Configuration**: Validated `tauri.conf.json` structure.
