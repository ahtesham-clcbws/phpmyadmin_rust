use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct ServerConfig {
    pub name: String,
    pub host: String,
    pub port: String, // String to handle empty defaults gracefully
    pub user: String,
    // Password usually not stored or stored encrypted - for simplicity now ignoring or leaving empty
    // PMA usually handles auth via cookie anyway
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct AppSettings {
    pub servers: Vec<ServerConfig>,
    pub theme: String,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            servers: vec![], // Empty by default -> fallback to localhost socket
            theme: "pmahomme".to_string(),
        }
    }
}

pub fn get_settings_path(app_handle: &tauri::AppHandle) -> PathBuf {
    // In v2, use path methods directly or app_config_dir
    // For simplicity in this iteration, using local execution dir or standard config
    app_handle.path().app_config_dir().unwrap_or(PathBuf::from(".")).join("settings.json")
}

pub fn load_settings(app_handle: &tauri::AppHandle) -> AppSettings {
    let path = get_settings_path(app_handle);
    if path.exists() {
        if let Ok(content) = fs::read_to_string(path) {
            if let Ok(settings) = serde_json::from_str(&content) {
                return settings;
            }
        }
    }
    AppSettings::default()
}

pub fn save_settings(app_handle: &tauri::AppHandle, settings: &AppSettings) -> Result<(),Box<dyn std::error::Error>> {
    let path = get_settings_path(app_handle);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = serde_json::to_string_pretty(settings)?;
    fs::write(path, content)?;
    Ok(())
}
