mod commands;
mod database;

use tauri::{
    menu::{MenuBuilder, MenuItemBuilder},
    tray::TrayIconBuilder,
    Manager,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .setup(|app| {
            let handle = app.handle().clone();

            tauri::async_runtime::spawn(async move {
                if let Err(e) = database::init_database_async(&handle).await {
                    eprintln!("Database init error: {}", e);
                }
            });

            // Create tray menu items
            let show_main = MenuItemBuilder::with_id("show_main", "Show Main Window").build(app)?;
            let show_ball = MenuItemBuilder::with_id("show_ball", "Show Floating Ball").build(app)?;
            let hide_ball = MenuItemBuilder::with_id("hide_ball", "Hide Floating Ball").build(app)?;
            let quit = MenuItemBuilder::with_id("quit", "Quit").build(app)?;

            let menu = MenuBuilder::new(app)
                .item(&show_main)
                .item(&show_ball)
                .item(&hide_ball)
                .separator()
                .item(&quit)
                .build()?;

            let app_handle = app.handle().clone();

            // Create tray icon
            let _tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Tiantian Fund Monitor")
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "show_main" => {
                            if let Some(win) = app.get_webview_window("main") {
                                let _ = win.show();
                                let _ = win.set_focus();
                                let _ = win.unminimize();
                            }
                        }
                        "show_ball" => {
                            if let Some(win) = app.get_webview_window("floating-ball") {
                                let _ = win.show();
                            }
                        }
                        "hide_ball" => {
                            if let Some(win) = app.get_webview_window("floating-ball") {
                                let _ = win.hide();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            // Listen for main window close event
            if let Some(main_win) = app.get_webview_window("main") {
                let app_handle_for_close = app.handle().clone();
                main_win.on_window_event(move |event| {
                    if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        if let Some(win) = app_handle_for_close.get_webview_window("main") {
                            let _ = win.hide();
                        }
                    }
                });
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_fund_list,
            commands::get_fund_estimation,
            commands::get_market_index,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
