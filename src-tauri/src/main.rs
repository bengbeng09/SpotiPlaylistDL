// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use std::thread;
use tauri::{Emitter, Window};

#[tauri::command]
fn download_playlist(window: Window, url: String, output_path: String) -> Result<String, String> {
    window.emit("download-event", format!("Starting download for: {}", url)).unwrap();

    let mut child = match Command::new("spotdl")
        .arg(&url)
        .arg("--output")
        .arg(&output_path)
        // Anti-bot measures
        .arg("--threads")
        .arg("1")
        .arg("--audio-provider")
        .arg("youtube")
        .stdout(Stdio::piped())
        .stderr(Stdio::piped()) // We are catching errors now
        .spawn()
    {
        Ok(process) => process,
        Err(e) => {
            let err_msg = format!("Failed to start spotDL. Error: {}", e);
            window.emit("download-event", &err_msg).unwrap();
            return Err(err_msg);
        }
    };

    // 1. Thread to read Normal Logs (stdout)
    let stdout = child.stdout.take().expect("Failed to open stdout");
    let window_clone_out = window.clone();
    thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines() {
            if let Ok(text) = line {
                window_clone_out.emit("download-event", text).unwrap();
            }
        }
    });

    // 2. Thread to read Errors (stderr)
    let stderr = child.stderr.take().expect("Failed to open stderr");
    let window_clone_err = window.clone();
    thread::spawn(move || {
        let reader = BufReader::new(stderr);
        for line in reader.lines() {
            if let Ok(text) = line {
                window_clone_err.emit("download-event", format!("ERROR: {}", text)).unwrap();
            }
        }
    });

    // 3. Thread to wait for the process to finish
    thread::spawn(move || {
        let status = child.wait().expect("Failed to wait on child");
        window.emit("download-event", format!("Process finished with status: {}", status)).unwrap();
    });

    Ok("Process started running in the background...".to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![download_playlist])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}