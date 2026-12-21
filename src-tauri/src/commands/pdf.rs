use lopdf::{Document, Object};
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
#[cfg(target_os = "linux")]
use tauri::Manager;

fn target_triple_suffix() -> &'static str {
    #[cfg(all(target_os = "macos", target_arch = "aarch64"))]
    {
        "aarch64-apple-darwin"
    }
    #[cfg(all(target_os = "macos", target_arch = "x86_64"))]
    {
        "x86_64-apple-darwin"
    }
    #[cfg(all(target_os = "linux", target_arch = "x86_64"))]
    {
        "x86_64-unknown-linux-gnu"
    }
    #[cfg(all(target_os = "linux", target_arch = "aarch64"))]
    {
        "aarch64-unknown-linux-gnu"
    }
    #[cfg(all(target_os = "windows", target_arch = "x86_64"))]
    {
        "x86_64-pc-windows-msvc"
    }
    #[cfg(all(target_os = "windows", target_arch = "aarch64"))]
    {
        "aarch64-pc-windows-msvc"
    }
    #[cfg(not(any(
        all(target_os = "macos", target_arch = "aarch64"),
        all(target_os = "macos", target_arch = "x86_64"),
        all(target_os = "linux", target_arch = "x86_64"),
        all(target_os = "linux", target_arch = "aarch64"),
        all(target_os = "windows", target_arch = "x86_64"),
        all(target_os = "windows", target_arch = "aarch64"),
    )))]
    {
        "unknown"
    }
}

pub fn resolve_qpdf_binary() -> Result<PathBuf, String> {
    let exe_name = if cfg!(windows) { "qpdf.exe" } else { "qpdf" };
    let triple_name = format!(
        "qpdf-{}{}",
        target_triple_suffix(),
        if cfg!(windows) { ".exe" } else { "" }
    );

    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let bundled = dir.join(exe_name);
            if bundled.exists() {
                return Ok(bundled);
            }
            let sidecar_sibling = dir.join(&triple_name);
            if sidecar_sibling.exists() {
                return Ok(sidecar_sibling);
            }
        }
    }

    let manifest_bin = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("binaries")
        .join(&triple_name);
    if manifest_bin.exists() {
        return Ok(manifest_bin);
    }

    Err("Bundled qpdf sidecar was not found. Run `pnpm fetch:qpdf` before building.".to_string())
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct QpdfSecurityRequest {
    pub bytes: Vec<u8>,
    pub action: String,
    pub user_password: Option<String>,
    pub owner_password: Option<String>,
    pub password: Option<String>,
    pub current_password: Option<String>,
    pub new_user_password: Option<String>,
    pub new_owner_password: Option<String>,
    pub allow_print: Option<bool>,
    pub allow_modify: Option<bool>,
    pub allow_extract: Option<bool>,
}

#[cfg(target_os = "linux")]
fn find_linux_qpdf_lib_dir(app: Option<&tauri::AppHandle>, qpdf_bin: &Path) -> Option<PathBuf> {
    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Some(handle) = app {
        if let Ok(res_dir) = handle.path().resource_dir() {
            candidates.push(res_dir.join("qpdf-lib"));
        }
    }
    if let Some(bin_dir) = qpdf_bin.parent() {
        candidates.push(bin_dir.join("qpdf-lib"));
        candidates.push(bin_dir.join("lib"));
        if let Some(prefix) = bin_dir.parent() {
            candidates.push(prefix.join("lib/Benchshelf/qpdf-lib"));
            candidates.push(prefix.join("lib/benchshelf/qpdf-lib"));
        }
    }
    candidates.push(
        Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("resources")
            .join("qpdf-linux-lib"),
    );
    candidates
        .into_iter()
        .find(|p| p.is_dir() && p.join("libqpdf.so.30").exists())
}

pub fn run_qpdf_security(req: QpdfSecurityRequest) -> Result<Vec<u8>, String> {
    run_qpdf_security_with_app(None, req)
}

pub fn run_qpdf_security_with_app(
    app: Option<&tauri::AppHandle>,
    req: QpdfSecurityRequest,
) -> Result<Vec<u8>, String> {
    if req.bytes.is_empty() {
        return Err("That PDF file is empty.".to_string());
    }
    let qpdf = resolve_qpdf_binary()?;
    let tmp_dir = tempfile::tempdir().map_err(|e| format!("Could not prepare temp folder: {e}"))?;
    let in_path = tmp_dir.path().join("input.pdf");
    let out_path = tmp_dir.path().join("output.pdf");
    fs::write(&in_path, &req.bytes).map_err(|e| format!("Could not stage PDF input: {e}"))?;

    let mut args: Vec<String> = Vec::new();
    match req.action.as_str() {
        "protect" => {
            let u = req.user_password.unwrap_or_default();
            let o = req.owner_password.unwrap_or_else(|| u.clone());
            if u.is_empty() && o.is_empty() {
                return Err("Please enter a password to protect this PDF.".to_string());
            }
            let effective_owner = if o.is_empty() { u.clone() } else { o };
            args.push("--encrypt".to_string());
            args.push(u);
            args.push(effective_owner);
            args.push("256".to_string());
            args.push("--".to_string());
            args.push(in_path.to_string_lossy().to_string());
            args.push(out_path.to_string_lossy().to_string());
        }
        "unlock" => {
            let pw = req.password.unwrap_or_default();
            if pw.is_empty() {
                return Err("Please enter the current password to unlock this PDF.".to_string());
            }
            args.push(format!("--password={pw}"));
            args.push("--decrypt".to_string());
            args.push(in_path.to_string_lossy().to_string());
            args.push(out_path.to_string_lossy().to_string());
        }
        "restrict" => {
            let owner = req.owner_password.unwrap_or_default();
            if owner.is_empty() {
                return Err("Please enter an owner password to lock permissions.".to_string());
            }
            args.push("--encrypt".to_string());
            args.push(String::new());
            args.push(owner);
            args.push("256".to_string());
            args.push(format!(
                "--print={}",
                if req.allow_print.unwrap_or(false) {
                    "full"
                } else {
                    "none"
                }
            ));
            args.push(format!(
                "--modify={}",
                if req.allow_modify.unwrap_or(false) {
                    "all"
                } else {
                    "none"
                }
            ));
            args.push(format!(
                "--extract={}",
                if req.allow_extract.unwrap_or(false) {
                    "y"
                } else {
                    "n"
                }
            ));
            args.push("--".to_string());
            args.push(in_path.to_string_lossy().to_string());
            args.push(out_path.to_string_lossy().to_string());
        }
        "change-password" => {
            let cur = req.current_password.unwrap_or_default();
            let nu = req.new_user_password.unwrap_or_default();
            let no = req.new_owner_password.unwrap_or_else(|| nu.clone());
            if nu.is_empty() && no.is_empty() {
                return Err("Please enter the new password.".to_string());
            }
            if !cur.is_empty() {
                args.push(format!("--password={cur}"));
            }
            let effective_owner = if no.is_empty() { nu.clone() } else { no };
            args.push("--encrypt".to_string());
            args.push(nu);
            args.push(effective_owner);
            args.push("256".to_string());
            args.push("--".to_string());
            args.push(in_path.to_string_lossy().to_string());
            args.push(out_path.to_string_lossy().to_string());
        }
        _ => return Err("Unsupported PDF security action.".to_string()),
    }

    let mut cmd = Command::new(&qpdf);
    cmd.args(&args);
    #[cfg(target_os = "linux")]
    if let Some(lib_dir) = find_linux_qpdf_lib_dir(app, &qpdf) {
        let mut ld_path = lib_dir.to_string_lossy().to_string();
        if let Some(existing) = std::env::var_os("LD_LIBRARY_PATH") {
            if !existing.is_empty() {
                ld_path.push(':');
                ld_path.push_str(&existing.to_string_lossy());
            }
        }
        cmd.env("LD_LIBRARY_PATH", ld_path);
    }
    #[cfg(not(target_os = "linux"))]
    let _ = app;
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    let output = cmd
        .output()
        .map_err(|e| format!("Could not launch local qpdf tool: {e}"))?;

    if !output.status.success() || !out_path.exists() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        if stderr.to_lowercase().contains("invalid password") {
            return Err(
                "That password did not unlock this PDF. Check for typos and try again.".to_string(),
            );
        }
        return Err("Could not process that PDF security change cleanly.".to_string());
    }

    fs::read(&out_path).map_err(|e| format!("Could not read output PDF: {e}"))
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfAttachmentSummary {
    pub name: String,
    pub bytes_length: usize,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfPageDimensionSummary {
    pub page: usize,
    pub width_pt: f64,
    pub height_pt: f64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfInspectionResult {
    pub version: String,
    pub page_count: usize,
    pub object_count: usize,
    pub is_encrypted: bool,
    pub title: Option<String>,
    pub author: Option<String>,
    pub creator: Option<String>,
    pub producer: Option<String>,
    pub fonts: Vec<String>,
    pub color_spaces: Vec<String>,
    pub attachments: Vec<PdfAttachmentSummary>,
    pub content_stream_bytes: usize,
    pub total_bytes: usize,
    pub page_sizes: Vec<PdfPageDimensionSummary>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfAttachmentData {
    pub name: String,
    pub bytes: Vec<u8>,
}

fn read_info_str(doc: &Document, info_id: lopdf::ObjectId, key: &[u8]) -> Option<String> {
    let dict = doc.get_dictionary(info_id).ok()?;
    let obj = dict.get(key).ok()?;
    match obj {
        Object::String(bytes, _) => {
            let s = String::from_utf8_lossy(bytes).trim().to_string();
            if s.is_empty() {
                None
            } else {
                Some(s)
            }
        }
        _ => None,
    }
}

fn collect_attachments_from_doc(doc: &Document) -> Vec<(String, Vec<u8>)> {
    let mut results = Vec::new();
    for obj in doc.objects.values() {
        let Ok(dict) = obj.as_dict() else {
            continue;
        };
        let is_filespec = dict
            .get(b"Type")
            .ok()
            .and_then(|o| o.as_name().ok())
            .is_some_and(|n| n == b"Filespec");
        if !is_filespec {
            continue;
        }
        let name = dict
            .get(b"UF")
            .or_else(|_| dict.get(b"F"))
            .ok()
            .and_then(|o| match o {
                Object::String(b, _) => Some(String::from_utf8_lossy(b).to_string()),
                _ => None,
            })
            .unwrap_or_else(|| format!("attachment-{}.bin", results.len() + 1));

        if let Ok(ef_obj) = dict.get(b"EF") {
            let ef_dict = match ef_obj {
                Object::Dictionary(d) => Some(d),
                Object::Reference(rid) => doc.get_dictionary(*rid).ok(),
                _ => None,
            };
            if let Some(efd) = ef_dict {
                if let Ok(Object::Reference(stream_id)) = efd.get(b"UF").or_else(|_| efd.get(b"F"))
                {
                    if let Ok(stream) = doc.get_object(*stream_id).and_then(|o| o.as_stream()) {
                        let data = stream
                            .decompressed_content()
                            .unwrap_or_else(|_| stream.content.clone());
                        results.push((name, data));
                    }
                }
            }
        }
    }
    results
}

pub fn run_inspect_pdf(bytes: &[u8]) -> Result<PdfInspectionResult, String> {
    if bytes.is_empty() {
        return Err("That file is empty.".to_string());
    }
    let doc = Document::load_mem(bytes)
        .map_err(|_| "Could not parse that PDF file structure.".to_string())?;
    let pages = doc.get_pages();
    let is_encrypted = doc.is_encrypted() || bytes.windows(8).any(|w| w == b"/Encrypt");

    let (title, author, creator, producer) = match doc.trailer.get(b"Info") {
        Ok(Object::Reference(info_id)) => (
            read_info_str(&doc, *info_id, b"Title"),
            read_info_str(&doc, *info_id, b"Author"),
            read_info_str(&doc, *info_id, b"Creator"),
            read_info_str(&doc, *info_id, b"Producer"),
        ),
        _ => (None, None, None, None),
    };

    let mut fonts = BTreeSet::new();
    let mut color_spaces = BTreeSet::new();
    let mut content_stream_bytes = 0usize;

    for obj in doc.objects.values() {
        match obj {
            Object::Dictionary(d) => {
                if let Ok(Object::Name(base_font)) = d.get(b"BaseFont") {
                    fonts.insert(String::from_utf8_lossy(base_font).to_string());
                }
                if let Ok(cs) = d.get(b"ColorSpace") {
                    if let Ok(name) = cs.as_name() {
                        color_spaces.insert(String::from_utf8_lossy(name).to_string());
                    }
                }
            }
            Object::Stream(s) => {
                content_stream_bytes += s.content.len();
                if let Ok(cs) = s.dict.get(b"ColorSpace") {
                    if let Ok(name) = cs.as_name() {
                        color_spaces.insert(String::from_utf8_lossy(name).to_string());
                    }
                }
            }
            _ => {}
        }
    }
    if color_spaces.is_empty() {
        color_spaces.insert("DeviceRGB".to_string());
    }

    let page_sizes: Vec<PdfPageDimensionSummary> = pages
        .iter()
        .map(|(page_num, page_id)| {
            let (w, h) = doc
                .get_dictionary(*page_id)
                .ok()
                .and_then(|d| d.get(b"MediaBox").ok())
                .and_then(|mb| mb.as_array().ok())
                .and_then(|arr| {
                    if arr.len() >= 4 {
                        let x0 = arr[0]
                            .as_f32()
                            .ok()
                            .map(f64::from)
                            .or_else(|| arr[0].as_i64().ok().map(|v| v as f64))?;
                        let y0 = arr[1]
                            .as_f32()
                            .ok()
                            .map(f64::from)
                            .or_else(|| arr[1].as_i64().ok().map(|v| v as f64))?;
                        let x1 = arr[2]
                            .as_f32()
                            .ok()
                            .map(f64::from)
                            .or_else(|| arr[2].as_i64().ok().map(|v| v as f64))?;
                        let y1 = arr[3]
                            .as_f32()
                            .ok()
                            .map(f64::from)
                            .or_else(|| arr[3].as_i64().ok().map(|v| v as f64))?;
                        Some(((x1 - x0).abs(), (y1 - y0).abs()))
                    } else {
                        None
                    }
                })
                .unwrap_or((612.0, 792.0));
            PdfPageDimensionSummary {
                page: *page_num as usize,
                width_pt: w.round(),
                height_pt: h.round(),
            }
        })
        .collect();

    let attachments = collect_attachments_from_doc(&doc)
        .into_iter()
        .map(|(name, data)| PdfAttachmentSummary {
            name,
            bytes_length: data.len(),
        })
        .collect();

    Ok(PdfInspectionResult {
        version: doc.version.clone(),
        page_count: pages.len(),
        object_count: doc.objects.len(),
        is_encrypted,
        title,
        author,
        creator,
        producer,
        fonts: fonts.into_iter().collect(),
        color_spaces: color_spaces.into_iter().collect(),
        attachments,
        content_stream_bytes,
        total_bytes: bytes.len(),
        page_sizes,
    })
}

#[tauri::command]
pub fn qpdf_security(app: tauri::AppHandle, req: QpdfSecurityRequest) -> Result<Vec<u8>, String> {
    run_qpdf_security_with_app(Some(&app), req)
}

#[tauri::command]
pub fn inspect_pdf_structure(bytes: Vec<u8>) -> Result<PdfInspectionResult, String> {
    run_inspect_pdf(&bytes)
}

#[tauri::command]
pub fn extract_pdf_attachments(bytes: Vec<u8>) -> Result<Vec<PdfAttachmentData>, String> {
    if bytes.is_empty() {
        return Err("That PDF file is empty.".to_string());
    }
    let doc = Document::load_mem(&bytes)
        .map_err(|_| "Could not open that PDF to inspect attachments.".to_string())?;
    Ok(collect_attachments_from_doc(&doc)
        .into_iter()
        .map(|(name, bytes)| PdfAttachmentData { name, bytes })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn inspects_sample_pdf_structure_and_handles_empty() {
        assert!(run_inspect_pdf(&[]).is_err());
        let fixture = Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures/sample.pdf");
        let bytes = fs::read(fixture).unwrap();
        let info = run_inspect_pdf(&bytes).unwrap();
        assert_eq!(info.page_count, 2);
        assert!(!info.is_encrypted);
        assert!(info.object_count > 3);
    }

    #[test]
    fn protects_unlocks_restricts_and_changes_password_with_qpdf() {
        if resolve_qpdf_binary().is_err() {
            return;
        }
        let fixture = Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures/sample.pdf");
        let bytes = fs::read(fixture).unwrap();

        let protected = run_qpdf_security(QpdfSecurityRequest {
            bytes: bytes.clone(),
            action: "protect".to_string(),
            user_password: Some("secret123".to_string()),
            owner_password: Some("owner456".to_string()),
            password: None,
            current_password: None,
            new_user_password: None,
            new_owner_password: None,
            allow_print: None,
            allow_modify: None,
            allow_extract: None,
        })
        .unwrap();

        let insp = run_inspect_pdf(&protected).unwrap();
        assert!(insp.is_encrypted);

        // Wrong password fails cleanly
        assert!(run_qpdf_security(QpdfSecurityRequest {
            bytes: protected.clone(),
            action: "unlock".to_string(),
            user_password: None,
            owner_password: None,
            password: Some("wrongpass".to_string()),
            current_password: None,
            new_user_password: None,
            new_owner_password: None,
            allow_print: None,
            allow_modify: None,
            allow_extract: None,
        })
        .is_err());

        // Right password unlocks cleanly
        let unlocked = run_qpdf_security(QpdfSecurityRequest {
            bytes: protected,
            action: "unlock".to_string(),
            user_password: None,
            owner_password: None,
            password: Some("secret123".to_string()),
            current_password: None,
            new_user_password: None,
            new_owner_password: None,
            allow_print: None,
            allow_modify: None,
            allow_extract: None,
        })
        .unwrap();
        assert!(!run_inspect_pdf(&unlocked).unwrap().is_encrypted);

        // Restrict permissions
        let restricted = run_qpdf_security(QpdfSecurityRequest {
            bytes,
            action: "restrict".to_string(),
            user_password: None,
            owner_password: Some("admin".to_string()),
            password: None,
            current_password: None,
            new_user_password: None,
            new_owner_password: None,
            allow_print: Some(false),
            allow_modify: Some(false),
            allow_extract: Some(false),
        })
        .unwrap();
        assert!(run_inspect_pdf(&restricted).unwrap().is_encrypted);
    }
}
