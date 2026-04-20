// Database initialization is handled by frontend using @tauri-apps/plugin-sql
// This file is kept for potential future backend-specific operations

use tauri::AppHandle;

pub async fn init_database_async(_app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    // Frontend handles database initialization via @tauri-apps/plugin-sql
    Ok(())
}
