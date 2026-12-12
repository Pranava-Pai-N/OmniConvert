use std::fs::OpenOptions;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use percent_encoding::percent_decode_str;
use tauri::Manager;

/// Writes `bytes` into `folder`, adding " (1)", " (2)"… so nothing is ever overwritten.
fn write_unique(folder: &Path, name: &str, bytes: &[u8]) -> std::io::Result<PathBuf> {
    // Keep only the last component so a name can never escape the folder.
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
                file.write_all(bytes)?;
                return Ok(candidate);
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e),
        }
    }
    Err(std::io::Error::new(ErrorKind::AlreadyExists, "too many files with this name"))
}

/// Saves a converted file. An empty folder means the user's Downloads folder.
#[tauri::command]
fn save_file(app: tauri::AppHandle, request: tauri::ipc::Request<'_>) -> Result<String, String> {
    let header = |key: &str| {
        let value = request.headers().get(key).and_then(|v| v.to_str().ok()).unwrap_or_default();
        percent_decode_str(value).decode_utf8_lossy().into_owned()
    };
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("expected file contents".into());
    };
    let folder = match header("x-folder") {
        f if f.is_empty() => app.path().download_dir().map_err(|e| e.to_string())?,
        f => PathBuf::from(f),
    };
    write_unique(&folder, &header("x-name"), bytes)
        .map(|path| path.display().to_string())
        .map_err(|e| format!("Could not save to {}: {e}", folder.display()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![save_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::write_unique;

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
