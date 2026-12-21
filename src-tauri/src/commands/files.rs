use serde::Serialize;
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Component, Path, PathBuf};
use zip::write::SimpleFileOptions;
use zip::{CompressionMethod, ZipArchive, ZipWriter};

#[derive(Debug, Serialize)]
pub struct FileMetadata {
    pub name: String,
    pub size: u64,
}

#[derive(Debug, Serialize)]
pub struct ZipEntryInfo {
    pub name: String,
    pub size: u64,
    pub compressed_size: u64,
    pub is_dir: bool,
}

#[derive(Debug, Serialize)]
pub struct ZipCreateInput {
    pub name: String,
    pub bytes: Vec<u8>,
}

#[derive(Debug, Serialize)]
pub struct ExtractedZipEntry {
    pub name: String,
    pub bytes: Vec<u8>,
}

#[derive(Debug, serde::Deserialize)]
pub struct ZipInputItem {
    pub name: String,
    pub bytes: Vec<u8>,
}

#[tauri::command]
pub fn read_file_bytes(path: String) -> Result<Vec<u8>, String> {
    fs::read(&path).map_err(|e| format!("Could not read file: {e}"))
}

#[tauri::command]
pub fn write_file_bytes(path: String, bytes: Vec<u8>) -> Result<(), String> {
    fs::write(&path, bytes).map_err(|e| format!("Could not save file: {e}"))
}

fn sanitize_single_filename(raw: &str) -> String {
    let base = Path::new(raw)
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("output.bin")
        .trim();
    if base.is_empty() || base == "." || base == ".." {
        "output.bin".to_string()
    } else {
        base.to_string()
    }
}

pub fn pick_non_overwriting_path(dir: &Path, file_name: &str) -> PathBuf {
    let clean = sanitize_single_filename(file_name);
    let initial = dir.join(&clean);
    if !initial.exists() {
        return initial;
    }
    let path_obj = Path::new(&clean);
    let stem = path_obj
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("output");
    let ext = path_obj.extension().and_then(|s| s.to_str());
    for i in 1..=9999u32 {
        let candidate_name = match ext {
            Some(e) if !e.is_empty() => format!("{stem}-{i}.{e}"),
            _ => format!("{stem}-{i}"),
        };
        let candidate = dir.join(candidate_name);
        if !candidate.exists() {
            return candidate;
        }
    }
    dir.join(format!("{stem}-copy"))
}

/// Saves bytes into `dir` using a non-overwriting filename (`stem-1.ext`, etc. if needed).
#[tauri::command]
pub fn write_file_unique_bytes(
    dir: String,
    file_name: String,
    bytes: Vec<u8>,
) -> Result<String, String> {
    let dir_path = PathBuf::from(&dir);
    if !dir_path.is_dir() {
        return Err("That output folder does not exist.".to_string());
    }
    let target = pick_non_overwriting_path(&dir_path, &file_name);
    fs::write(&target, bytes).map_err(|e| format!("Could not save file: {e}"))?;
    Ok(target.to_string_lossy().to_string())
}

/// Computes a non-overwriting path inside `dir` without modifying files yet (used by sidecars).
#[tauri::command]
pub fn resolve_unique_output_path(dir: String, file_name: String) -> Result<String, String> {
    let dir_path = PathBuf::from(&dir);
    if !dir_path.is_dir() {
        return Err("That output folder does not exist.".to_string());
    }
    Ok(pick_non_overwriting_path(&dir_path, &file_name)
        .to_string_lossy()
        .to_string())
}

/// Reveals an existing local file in the OS file manager (Finder, Explorer, or Linux file manager).
#[tauri::command]
pub fn reveal_in_finder(path: String) -> Result<(), String> {
    let target = Path::new(&path);
    if !target.exists() {
        return Err("Saved file could not be found on disk.".to_string());
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("/usr/bin/open")
            .args(["-R", &path])
            .status()
            .map_err(|e| format!("Could not open Finder: {e}"))?;
        Ok(())
    }
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        let sanitized = path.replace('"', "");
        std::process::Command::new("explorer.exe")
            .raw_arg(format!("/select,\"{sanitized}\""))
            .spawn()
            .map_err(|e| format!("Could not open File Explorer: {e}"))?;
        Ok(())
    }
    #[cfg(target_os = "linux")]
    {
        let dir = target.parent().unwrap_or_else(|| Path::new("."));
        std::process::Command::new("xdg-open")
            .arg(dir)
            .spawn()
            .map_err(|e| format!("Could not open file manager: {e}"))?;
        Ok(())
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows", target_os = "linux")))]
    {
        let _ = target;
        Ok(())
    }
}

#[tauri::command]
pub fn get_file_metadata(path: String) -> Result<FileMetadata, String> {
    let meta = fs::metadata(&path).map_err(|e| format!("Could not inspect file: {e}"))?;
    let name = Path::new(&path)
        .file_name()
        .and_then(|s| s.to_str())
        .unwrap_or("file")
        .to_string();
    Ok(FileMetadata {
        name,
        size: meta.len(),
    })
}

fn sanitize_zip_entry_name(raw: &str) -> Result<String, String> {
    let rel = Path::new(raw);
    let mut clean = PathBuf::new();
    for comp in rel.components() {
        match comp {
            Component::Normal(part) => clean.push(part),
            Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => {
                return Err(format!("Unsafe archive entry path rejected: {raw}"));
            }
        }
    }
    let text = clean.to_string_lossy().replace('\\', "/");
    if text.is_empty() {
        return Err("Empty archive entry name".to_string());
    }
    Ok(text)
}

pub fn create_zip_bytes(items: &[ZipInputItem], level: &str) -> Result<Vec<u8>, String> {
    if items.is_empty() {
        return Err("Please add at least one file to pack into a ZIP.".to_string());
    }
    let compression_level = match level {
        "store" => 0,
        "smallest" => 9,
        _ => 6,
    };
    let method = if compression_level == 0 {
        CompressionMethod::Stored
    } else {
        CompressionMethod::Deflated
    };

    let mut cursor = std::io::Cursor::new(Vec::new());
    {
        let mut writer = ZipWriter::new(&mut cursor);
        let options = SimpleFileOptions::default()
            .compression_method(method)
            .compression_level(if compression_level == 0 {
                None
            } else {
                Some(compression_level)
            });

        for item in items {
            let safe_name = sanitize_zip_entry_name(&item.name)?;
            writer
                .start_file(&safe_name, options)
                .map_err(|e| format!("Could not add {safe_name} to ZIP: {e}"))?;
            writer
                .write_all(&item.bytes)
                .map_err(|e| format!("Could not write {safe_name} to ZIP: {e}"))?;
        }
        writer
            .finish()
            .map_err(|e| format!("Could not finalize ZIP archive: {e}"))?;
    }
    Ok(cursor.into_inner())
}

pub fn inspect_zip_bytes(zip_bytes: &[u8]) -> Result<Vec<ZipEntryInfo>, String> {
    let reader = std::io::Cursor::new(zip_bytes);
    let mut archive =
        ZipArchive::new(reader).map_err(|_| "That file does not look like a valid ZIP archive.")?;

    let mut entries = Vec::with_capacity(archive.len());
    for i in 0..archive.len() {
        let file = archive
            .by_index(i)
            .map_err(|e| format!("Could not read ZIP entry: {e}"))?;
        entries.push(ZipEntryInfo {
            name: file.name().to_string(),
            size: file.size(),
            compressed_size: file.compressed_size(),
            is_dir: file.is_dir(),
        });
    }
    Ok(entries)
}

pub fn extract_zip_bytes(zip_bytes: &[u8]) -> Result<Vec<ExtractedZipEntry>, String> {
    let reader = std::io::Cursor::new(zip_bytes);
    let mut archive =
        ZipArchive::new(reader).map_err(|_| "That file does not look like a valid ZIP archive.")?;

    let mut extracted = Vec::new();
    for i in 0..archive.len() {
        let mut file = archive
            .by_index(i)
            .map_err(|e| format!("Could not read ZIP entry: {e}"))?;
        if file.is_dir() {
            continue;
        }
        let safe_name = sanitize_zip_entry_name(file.name())?;
        let mut buf = Vec::with_capacity(file.size() as usize);
        file.read_to_end(&mut buf)
            .map_err(|e| format!("Could not extract {safe_name}: {e}"))?;
        extracted.push(ExtractedZipEntry {
            name: safe_name,
            bytes: buf,
        });
    }
    Ok(extracted)
}

pub fn extract_zip_to_dir(zip_bytes: &[u8], out_dir: &Path) -> Result<Vec<String>, String> {
    let entries = extract_zip_bytes(zip_bytes)?;
    fs::create_dir_all(out_dir).map_err(|e| format!("Could not create output folder: {e}"))?;
    let mut written = Vec::with_capacity(entries.len());
    for entry in entries {
        let target = out_dir.join(&entry.name);
        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Could not create subfolder: {e}"))?;
        }
        let mut f =
            File::create(&target).map_err(|e| format!("Could not create {}: {e}", entry.name))?;
        f.write_all(&entry.bytes)
            .map_err(|e| format!("Could not write {}: {e}", entry.name))?;
        written.push(entry.name);
    }
    Ok(written)
}

#[tauri::command]
pub fn zip_create(items: Vec<ZipInputItem>, level: String) -> Result<Vec<u8>, String> {
    create_zip_bytes(&items, &level)
}

#[tauri::command]
pub fn zip_inspect(bytes: Vec<u8>) -> Result<Vec<ZipEntryInfo>, String> {
    inspect_zip_bytes(&bytes)
}

#[tauri::command]
pub fn zip_extract(bytes: Vec<u8>) -> Result<Vec<ExtractedZipEntry>, String> {
    extract_zip_bytes(&bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn roundtrip_zip_create_inspect_extract() {
        let items = vec![
            ZipInputItem {
                name: "hello.txt".to_string(),
                bytes: b"hello toolbox".to_vec(),
            },
            ZipInputItem {
                name: "nested/data.json".to_string(),
                bytes: br#"{"ok":true}"#.to_vec(),
            },
        ];
        let zipped = create_zip_bytes(&items, "balanced").expect("zip creation failed");
        let entries = inspect_zip_bytes(&zipped).expect("zip inspect failed");
        assert_eq!(entries.len(), 2);
        assert_eq!(entries[0].name, "hello.txt");

        let extracted = extract_zip_bytes(&zipped).expect("zip extract failed");
        assert_eq!(extracted.len(), 2);
        assert_eq!(extracted[0].bytes, b"hello toolbox");
        assert_eq!(extracted[1].name, "nested/data.json");
    }

    #[test]
    fn rejects_empty_zip_input_and_invalid_zip() {
        assert!(create_zip_bytes(&[], "balanced").is_err());
        assert!(inspect_zip_bytes(b"not a zip").is_err());
        assert!(extract_zip_bytes(b"not a zip").is_err());
    }

    #[test]
    fn rejects_path_traversal_entries() {
        let bad = vec![ZipInputItem {
            name: "../evil.txt".to_string(),
            bytes: b"nope".to_vec(),
        }];
        assert!(create_zip_bytes(&bad, "balanced").is_err());
    }

    #[test]
    fn non_overwriting_path_adds_numeric_suffix() {
        let dir = tempfile::tempdir().unwrap();
        let first = pick_non_overwriting_path(dir.path(), "photo.jpg");
        assert_eq!(first.file_name().unwrap(), "photo.jpg");
        fs::write(&first, b"1").unwrap();

        let second = pick_non_overwriting_path(dir.path(), "photo.jpg");
        assert_eq!(second.file_name().unwrap(), "photo-1.jpg");
        fs::write(&second, b"2").unwrap();

        let third = pick_non_overwriting_path(dir.path(), "photo.jpg");
        assert_eq!(third.file_name().unwrap(), "photo-2.jpg");
    }
}
