use std::fs::OpenOptions;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use percent_encoding::percent_decode_str;
use tauri::Manager;

const OUTPUT_EXTENSIONS: &[&str] = &[
    "png", "jpg", "webp", "bmp", "ico", "csv", "tsv", "json", "md", "html", "txt",
];

fn has_allowed_extension(name: &str) -> bool {
    Path::new(name)
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| OUTPUT_EXTENSIONS.contains(&e.to_ascii_lowercase().as_str()))
}

fn write_unique(folder: &Path, name: &str, bytes: &[u8]) -> std::io::Result<PathBuf> {
    let name = Path::new(name)
        .file_name()
        .ok_or_else(|| std::io::Error::new(ErrorKind::InvalidInput, "invalid file name"))?;
    let stem = Path::new(name).file_stem().unwrap_or(name).to_string_lossy().into_owned();
    let extension = Path::new(name)
        .extension()
        .map(|e| format!(".{}", e.to_string_lossy()))
        .unwrap_or_default();

    for n in 0..10_000 {
        let candidate = match n {
            0 => folder.join(name),
            _ => folder.join(format!("{stem} ({n}){extension}")),
        };
        match OpenOptions::new().write(true).create_new(true).open(&candidate) {
            Ok(mut file) => {
                if let Err(e) = file.write_all(bytes) {
                    drop(file);
                    let _ = std::fs::remove_file(&candidate);
                    return Err(e);
                }
                return Ok(candidate);
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e),
        }
    }
    Err(std::io::Error::new(ErrorKind::AlreadyExists, "too many files with this name"))
}

#[tauri::command]
async fn save_file(
    app: tauri::AppHandle,
    request: tauri::ipc::Request<'_>,
) -> Result<String, String> {
    let header = |key: &str| {
        let value = request.headers().get(key).and_then(|v| v.to_str().ok()).unwrap_or_default();
        percent_decode_str(value).decode_utf8_lossy().into_owned()
    };
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("expected file contents".into());
    };
    let name = header("x-name");
    if !has_allowed_extension(&name) {
        return Err(format!("OmniConvert does not save this type of file: {name}"));
    }
    let folder = match header("x-folder") {
        f if f.is_empty() => app.path().download_dir().map_err(|e| e.to_string())?,
        f => PathBuf::from(f),
    };
    if !folder.is_absolute() || !folder.is_dir() {
        return Err(format!(
            "The output folder is not available: {}. Choose it again in Settings.",
            folder.display()
        ));
    }
    write_unique(&folder, &name, bytes)
        .map(|path| path.display().to_string())
        .map_err(|e| format!("Could not save to {}: {e}", folder.display()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_window_state::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::{has_allowed_extension, write_unique};

    #[test]
    fn refuses_programs_and_scripts() {
        assert!(has_allowed_extension("photo.PNG"));
        for name in ["run.exe", "run.bat", "run.ps1", "noextension", "a.png.exe"] {
            assert!(!has_allowed_extension(name), "{name}");
        }
    }

    #[test]
    fn never_overwrites_and_stays_in_folder() {
        let folder = std::env::temp_dir().join(format!("omniconvert-test-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        let first = write_unique(&folder, "a.txt", b"1").unwrap();
        let second = write_unique(&folder, "../../a.txt", b"2").unwrap();
        assert_eq!(first, folder.join("a.txt"));
        assert_eq!(second, folder.join("a (1).txt"));
        assert_eq!(std::fs::read(first).unwrap(), b"1");
        std::fs::remove_dir_all(folder).unwrap();
    }
}
