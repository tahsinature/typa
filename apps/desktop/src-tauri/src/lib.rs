use arboard::{Clipboard, ImageData};
use serde::Serialize;
use std::collections::HashMap;
use std::process::Command as StdCommand;
use std::sync::atomic::{AtomicUsize, Ordering};
use sysinfo::System;
use tauri::menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder};
use tauri::{Emitter, EventTarget, Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_dialog::DialogExt;

mod open_with;
mod browser;
mod process_manager;
mod preferences;
mod preferences_settings;
mod updater;

/* ── Existing commands ── */

/// Receives raw RGBA bytes as the request body (no JSON) with `width`/`height` headers.
/// `async` so the clipboard write runs off the main thread and the UI stays responsive.
#[tauri::command]
async fn copy_image_to_clipboard(request: tauri::ipc::Request<'_>) -> Result<(), String> {
    let tauri::ipc::InvokeBody::Raw(rgba) = request.body() else {
        return Err("Expected raw image bytes".into());
    };
    let dimension = |name: &str| {
        request
            .headers()
            .get(name)
            .and_then(|value| value.to_str().ok())
            .and_then(|value| value.parse::<usize>().ok())
            .ok_or_else(|| format!("Missing image {name}"))
    };
    let (width, height) = (dimension("width")?, dimension("height")?);
    if rgba.len() != width * height * 4 {
        return Err("Image size does not match its pixel data".into());
    }
    let mut clipboard = Clipboard::new().map_err(|e| e.to_string())?;
    let img = ImageData {
        width,
        height,
        bytes: rgba.as_slice().into(),
    };
    clipboard.set_image(img).map_err(|e| e.to_string())
}

#[derive(Serialize)]
struct ClipboardImage {
    rgba: Vec<u8>,
    width: u32,
    height: u32,
}

#[tauri::command]
fn read_image_from_clipboard() -> Result<Option<ClipboardImage>, String> {
    let mut clipboard = Clipboard::new().map_err(|e| e.to_string())?;
    match clipboard.get_image() {
        Ok(img) => Ok(Some(ClipboardImage {
            rgba: img.bytes.into_owned(),
            width: img.width as u32,
            height: img.height as u32,
        })),
        // Most "no image" errors surface as ContentNotAvailable; treat all read errors as "no image".
        Err(_) => Ok(None),
    }
}

/// Receives PNG bytes as the raw request body and an ASCII `file-name` header.
#[tauri::command]
async fn save_png_file(app: tauri::AppHandle, request: tauri::ipc::Request<'_>) -> Result<(), String> {
    let tauri::ipc::InvokeBody::Raw(png_data) = request.body() else {
        return Err("Expected raw PNG bytes".into());
    };
    let file_name = request
        .headers()
        .get("file-name")
        .and_then(|value| value.to_str().ok())
        .unwrap_or("Image.png")
        .to_string();

    let (tx, rx) = std::sync::mpsc::channel();

    app.dialog()
        .file()
        .add_filter("PNG Image", &["png"])
        .set_file_name(file_name)
        .save_file(move |path| {
            let _ = tx.send(path);
        });

    let path = rx.recv().map_err(|e| e.to_string())?;

    match path {
        Some(path) => {
            let mut path = path.into_path().map_err(|e| e.to_string())?;
            if path.extension().map_or(true, |ext| !ext.eq_ignore_ascii_case("png")) {
                path.as_mut_os_string().push(".png");
            }
            std::fs::write(path, png_data).map_err(|e| e.to_string())
        }
        None => Ok(()),
    }
}

/* ── Port Manager ── */

#[derive(Serialize, Clone, Debug)]
pub struct PortInfo {
    pub pid: u32,
    pub name: String,
    pub port: u16,
    pub protocol: String,
    pub state: String,
    pub local_address: String,
    pub remote_address: String,
    pub command: String,
    pub memory_bytes: u64,
    pub start_time: Option<u64>,
    pub uptime_seconds: Option<u64>,
}

/// Raw entry parsed from platform-specific commands (before sysinfo enrichment)
#[derive(Debug)]
struct RawPortEntry {
    pid: u32,
    port: u16,
    protocol: String,
    state: String,
    local_address: String,
    remote_address: String,
}

#[cfg(target_os = "macos")]
fn parse_port_entries() -> Vec<RawPortEntry> {
    let output = StdCommand::new("lsof")
        .args(["-iTCP", "-iUDP", "-P", "-n"])
        .output();

    let output = match output {
        Ok(o) => String::from_utf8_lossy(&o.stdout).to_string(),
        Err(_) => return Vec::new(),
    };

    let mut entries = Vec::new();
    for line in output.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 9 {
            continue;
        }

        let pid: u32 = match parts[1].parse() {
            Ok(p) => p,
            Err(_) => continue,
        };

        let protocol = parts[7].to_string(); // TCP or UDP
        let name_field = parts[8..].join(" ");

        // Parse NAME field: "addr:port (STATE)" or "addr:port->remote:port (STATE)"
        let (local_address, remote_address, state) = parse_lsof_name(&name_field);

        let port = extract_port_from_address(&local_address);

        if let Some(port) = port {
            entries.push(RawPortEntry {
                pid,
                port,
                protocol,
                state,
                local_address,
                remote_address,
            });
        }
    }
    entries
}

#[cfg(target_os = "macos")]
fn parse_lsof_name(name: &str) -> (String, String, String) {
    // Extract state from parentheses at the end
    let (addr_part, state) = if let Some(paren_start) = name.rfind('(') {
        let state = name[paren_start + 1..].trim_end_matches(')').to_string();
        (name[..paren_start].trim(), state)
    } else {
        (name.trim(), String::new())
    };

    // Check for -> (connection)
    if let Some(arrow_pos) = addr_part.find("->") {
        let local = addr_part[..arrow_pos].to_string();
        let remote = addr_part[arrow_pos + 2..].to_string();
        (local, remote, state)
    } else {
        (addr_part.to_string(), String::new(), state)
    }
}

#[cfg(target_os = "linux")]
fn parse_port_entries() -> Vec<RawPortEntry> {
    let output = StdCommand::new("ss")
        .args(["-tulnp"])
        .output();

    let output = match output {
        Ok(o) => String::from_utf8_lossy(&o.stdout).to_string(),
        Err(_) => return Vec::new(),
    };

    let mut entries = Vec::new();
    for line in output.lines().skip(1) {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 6 {
            continue;
        }

        let protocol = match parts[0] {
            "tcp" => "TCP",
            "udp" => "UDP",
            _ => continue,
        }
        .to_string();

        let state = parts[1].to_string();
        let local_address = parts[4].to_string();
        let remote_address = parts[5].to_string();
        let port = extract_port_from_address(&local_address);

        // Extract PID from process field: users:(("name",pid=1234,fd=3))
        let pid = if parts.len() > 6 {
            extract_pid_from_ss_process(&parts[6..].join(" "))
        } else {
            None
        };

        if let (Some(port), Some(pid)) = (port, pid) {
            entries.push(RawPortEntry {
                pid,
                port,
                protocol,
                state,
                local_address,
                remote_address,
            });
        }
    }
    entries
}

#[cfg(target_os = "linux")]
fn extract_pid_from_ss_process(process: &str) -> Option<u32> {
    // Format: users:(("name",pid=1234,fd=3))
    if let Some(pid_start) = process.find("pid=") {
        let rest = &process[pid_start + 4..];
        let pid_str: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
        pid_str.parse().ok()
    } else {
        None
    }
}

#[cfg(target_os = "windows")]
fn parse_port_entries() -> Vec<RawPortEntry> {
    let output = StdCommand::new("netstat")
        .args(["-ano"])
        .output();

    let output = match output {
        Ok(o) => String::from_utf8_lossy(&o.stdout).to_string(),
        Err(_) => return Vec::new(),
    };

    let mut entries = Vec::new();
    for line in output.lines() {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() < 5 {
            continue;
        }

        let protocol = match parts[0] {
            "TCP" => "TCP",
            "UDP" => "UDP",
            _ => continue,
        }
        .to_string();

        let local_address = parts[1].to_string();
        let remote_address = parts[2].to_string();
        let state = if protocol == "TCP" {
            parts[3].to_string()
        } else {
            String::new()
        };
        let pid_idx = if protocol == "TCP" { 4 } else { 3 };
        let pid: u32 = match parts.get(pid_idx).and_then(|p| p.parse().ok()) {
            Some(p) => p,
            None => continue,
        };

        let port = extract_port_from_address(&local_address);

        if let Some(port) = port {
            entries.push(RawPortEntry {
                pid,
                port,
                protocol,
                state,
                local_address,
                remote_address,
            });
        }
    }
    entries
}

fn extract_port_from_address(addr: &str) -> Option<u16> {
    // Handle formats: "*:port", "0.0.0.0:port", "[::]:port", "127.0.0.1:port"
    if let Some(colon_pos) = addr.rfind(':') {
        addr[colon_pos + 1..].parse().ok()
    } else {
        None
    }
}

fn enrich_with_sysinfo(raw_entries: Vec<RawPortEntry>) -> Vec<PortInfo> {
    let sys = System::new_all();

    #[derive(Clone, Default)]
    struct ProcessDetails {
        name: String,
        command: String,
        memory_bytes: u64,
        start_time: Option<u64>,
        uptime_seconds: Option<u64>,
    }

    // Build a map of PID -> process info
    let mut process_cache: HashMap<u32, ProcessDetails> = HashMap::new();

    for entry in &raw_entries {
        if process_cache.contains_key(&entry.pid) {
            continue;
        }

        let pid = sysinfo::Pid::from_u32(entry.pid);
        if let Some(process) = sys.process(pid) {
            let name = process.name().to_string_lossy().to_string();
            let cmd = process
                .cmd()
                .iter()
                .map(|s| s.to_string_lossy().to_string())
                .collect::<Vec<_>>()
                .join(" ");
            let start_time = process.start_time();
            process_cache.insert(entry.pid, ProcessDetails {
                name,
                command: cmd,
                memory_bytes: process.memory(),
                start_time: (start_time > 0).then_some(start_time),
                uptime_seconds: (start_time > 0).then(|| process.run_time()),
            });
        } else {
            process_cache.insert(entry.pid, ProcessDetails::default());
        }
    }

    raw_entries
        .into_iter()
        .map(|entry| {
            let process = process_cache
                .get(&entry.pid)
                .cloned()
                .unwrap_or_default();

            PortInfo {
                pid: entry.pid,
                name: process.name,
                port: entry.port,
                protocol: entry.protocol,
                state: entry.state,
                local_address: entry.local_address,
                remote_address: entry.remote_address,
                command: process.command,
                memory_bytes: process.memory_bytes,
                start_time: process.start_time,
                uptime_seconds: process.uptime_seconds,
            }
        })
        .collect()
}

#[tauri::command]
fn scan_ports() -> Result<Vec<PortInfo>, String> {
    let raw = parse_port_entries();
    Ok(enrich_with_sysinfo(raw))
}

#[tauri::command]
fn kill_process(pid: u32) -> Result<(), String> {
    #[cfg(unix)]
    {
        let output = StdCommand::new("kill")
            .args(["-15", &pid.to_string()])
            .output()
            .map_err(|e| e.to_string())?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(format!("Failed to kill process {}: {}", pid, stderr));
        }
    }
    #[cfg(windows)]
    {
        let output = StdCommand::new("taskkill")
            .args(["/PID", &pid.to_string(), "/F"])
            .output()
            .map_err(|e| e.to_string())?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(format!("Failed to kill process {}: {}", pid, stderr));
        }
    }
    Ok(())
}

/* ── Windows ── */

/// Labels for windows opened at runtime; "main" is the startup window.
static WINDOW_COUNTER: AtomicUsize = AtomicUsize::new(2);

/// Open a fresh, independent app window (its own tabs). Mirrors the main
/// window's size and macOS title-bar style, cascaded from the focused window.
fn open_new_window(app: &tauri::AppHandle) {
    let label = format!("win-{}", WINDOW_COUNTER.fetch_add(1, Ordering::Relaxed));

    let mut builder = WebviewWindowBuilder::new(app, &label, WebviewUrl::App("index.html".into()))
        .title("Typa")
        .inner_size(1000.0, 660.0)
        .min_inner_size(680.0, 400.0);

    #[cfg(target_os = "macos")]
    {
        builder = builder
            .title_bar_style(tauri::TitleBarStyle::Overlay)
            .hidden_title(true);
    }

    // Cascade from the focused window so new windows don't stack exactly.
    if let Some(focused) = app
        .webview_windows()
        .values()
        .find(|w| w.label() != "preferences" && w.is_focused().unwrap_or(false))
    {
        if let Ok(pos) = focused.outer_position() {
            builder = builder.position((pos.x + 32) as f64, (pos.y + 32) as f64);
        }
    }

    if let Err(e) = builder.build() {
        eprintln!("failed to open new window: {e}");
    }
}

/* ── App Entry ── */

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            open_with::clear_cache(app.handle());
            // App menu and window actions. ⌘W stays the in-app "close tab" shortcut.
            let new_window = MenuItemBuilder::new("New Window")
                .id("new_window")
                .accelerator("CmdOrCtrl+N")
                .build(app)?;

            let preferences = MenuItemBuilder::new("Settings…")
                .id("preferences")
                .accelerator("CmdOrCtrl+,")
                .build(app)?;
            let about = MenuItemBuilder::new("About Typa")
                .id("about")
                .build(app)?;
            let app_menu = SubmenuBuilder::new(app, "Typa")
                .item(&about)
                .item(&preferences)
                .separator();
            #[cfg(target_os = "macos")]
            let app_menu = app_menu
                .hide_with_text("Hide Typa")
                .hide_others()
                .show_all()
                .separator();
            let app_menu = app_menu.quit_with_text("Quit Typa").build()?;

            let save = MenuItemBuilder::new("Save")
                .id("save")
                .accelerator("CmdOrCtrl+S")
                .build(app)?;
            let file_menu = SubmenuBuilder::new(app, "File")
                .item(&new_window)
                .separator()
                .item(&save)
                .build()?;

            // Native edit actions route clipboard shortcuts to the focused webview on macOS.
            let edit_menu = SubmenuBuilder::new(app, "Edit")
                .undo()
                .redo()
                .separator()
                .cut()
                .copy()
                .paste()
                .select_all()
                .build()?;

            let window_menu = SubmenuBuilder::new(app, "Window").minimize().build()?;

            let menu = MenuBuilder::new(app)
                .items(&[&app_menu, &file_menu, &edit_menu, &window_menu])
                .build()?;
            app.set_menu(menu)?;

            app.on_menu_event(move |app, event| {
                if event.id() == preferences.id() {
                    if let Err(error) = preferences::open_preferences(app.clone()) {
                        eprintln!("failed to open preferences: {error}");
                    }
                } else if event.id() == about.id() {
                    if let Err(error) = preferences::open_about(app.clone()) {
                        eprintln!("failed to open About preferences: {error}");
                    }
                } else if event.id() == new_window.id() {
                    open_new_window(app);
                } else if event.id() == save.id() {
                    let windows = app.webview_windows();
                    if let Some(window) = windows.values().find(|w| w.is_focused().unwrap_or(false)) {
                        let target = EventTarget::webview_window(window.label());
                        if let Err(error) = app.emit_to(target, "save-active-tab", ()) {
                            eprintln!("failed to request save: {error}");
                        }
                    }
                }
            });

            if !cfg!(debug_assertions) {
                updater::check(app.handle().clone());
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            preferences::open_preferences,
            preferences_settings::load_preferences,
            preferences_settings::save_preferences,
            copy_image_to_clipboard,
            read_image_from_clipboard,
            save_png_file,
            open_with::list_image_apps,
            open_with::open_image_with,
            browser::open_browser_url,
            scan_ports,
            process_manager::scan_processes,
            process_manager::terminate_process,
            kill_process
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
