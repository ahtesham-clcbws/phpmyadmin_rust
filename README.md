# PHPMyAdmin Native (Tauri)

A persistent, secure, and native desktop wrapper for [PHPMyAdmin](https://www.phpmyadmin.net/) built with [Tauri](https://tauri.app/) and Rust.

## Features
- **Portable & Self-Contained**: Bundles a static PHP binary (Linux x86_64), requiring **zero system dependencies**.
- **Native Experience**: Runs as a standalone desktop application.
- **Zero Configuration**: Automatically launches a dedicated PHP server and generates secure configuration (`blowfish_secret`, `TempDir`) on startup.
- **Persistent Settings**: Manage multiple server connections via a native Settings UI.
- **Auto-Updates**:
    - **App Version Sync**: Automatically syncs the app version with the PHPMyAdmin version.
    - **PMA Updater**: Built-in script to fetch and update the PHPMyAdmin core from GitHub.
- **Secure Branding**: Integrated, tamper-resistant branding footer with developer contact information.

## Developer & Credits
**Built with &hearts; by [Broadway Web Services](https://www.clcbws.com)**

**Developer**: Ahtesham  
**Email**: [ahtesham2000@gmail.com](mailto:ahtesham2000@gmail.com)  
**Mobile**: +91-9810-76-3314

## Prerequisites for Building
- **Node.js** (v16+)
- **Rust** (cargo)
- **Linux** (for AppImage/Deb build)

## Usage

### 1. Installation
Download the latest `.AppImage` or `.deb` from the [Releases](https://github.com/ahtesham-clcbws/phpmyadmin_rust/releases) page.

### 2. Development Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   cd src-tauri && cargo fetch
   ```
3. Download the static PHP binary:
   ```bash
   npm run download-php
   ```
4. Run in development mode:
   ```bash
   npm run tauri dev
   ```

### 3. Building for Production
To create a production build (AppImage & Deb):
```bash
# Recommended build command for modern Linux distros
NO_STRIP=true npm run tauri build
```
Artifacts will be output to `src-tauri/target/release/bundle/`.

### 4. Updating PHPMyAdmin Core
To fetch the latest PHPMyAdmin version from GitHub and sync the app version:
```bash
npm run update-pma
```

### Verifying and Logging
To check if the application is running correctly or to debug issues:
1. **Navigate to the AppImage directory**:
   ```bash
   cd src-tauri/target/release/bundle/appimage/
   ```
2. **Run with terminal logging**:
   ```bash
   ./PHPMyAdminNative_0.1.0_amd64.AppImage
   ```
3. **Advanced Logging**: To see detailed Tauri and internal server logs:
   ```bash
   RUST_LOG=info ./PHPMyAdminNative_0.1.0_amd64.AppImage
   ```

### AppImage Build Failure
If `npm run tauri build` fails with `failed to run linuxdeploy`:
1. **Missing libfuse2**: Ensure `libfuse2` is installed on your system (`sudo apt install libfuse2`).
2. **Strip Error**: If the error mentions `Strip call failed` or `unknown type [0x13] section .relr.dyn`, use the `NO_STRIP=true` flag as shown above.
3. **FUSE Support**: If building inside a container or VM without FUSE, try:
   ```bash
   APPIMAGE_EXTRACT_AND_RUN=1 npm run tauri build
   ```

### PHP Server Issues
- Ensure the `phpMyAdmin` folder exists in the project root.
- If the app shows a connection error, verify that the bundled PHP binary is correctly located in `src-tauri/bin/`.

## License
MIT License. See [LICENSE](./LICENSE) for details.

Copyright (c) 2025 Broadway Web Services. All Rights Reserved.
