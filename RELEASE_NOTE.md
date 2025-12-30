# release_v0.1.0

First stable release of **PHPMyAdmin Native**.

## Changes
- **Native Wrapper**: Fully functional Tauri-based desktop application.
- **Portability**: Bundles static PHP 8.x for Linux x86_64 - Zero dependencies.
- **Security**: 
    - Auto-generated `blowfish_secret` on startup.
    - Tamper-resistant "Broadway Web Services" branding with runtime integrity checks.
- **Features**:
    - Native Settings UI.
    - Automatic PHPMyAdmin core updates via `npm run update-pma`.
    - Version synchronization.
    - Persistent configuration.
    
## Installation
- **AppImage**: Download `phpmyadmin-native_0.1.0_amd64.AppImage`, make executable (`chmod +x`), and run.
- **Deb**: Install via `dpkg -i phpmyadmin-native_0.1.0_amd64.deb`.

Built with &hearts; by Broadway Web Services.
