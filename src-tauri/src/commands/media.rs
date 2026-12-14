use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaProcessRequest {
    pub input_path: String,
    pub output_path: String,
    pub operation: String,
    pub preset: Option<String>,
    pub format: Option<String>,
    pub start_time: Option<String>,
    pub end_time: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaProcessResult {
    pub output_path: String,
    pub input_size: u64,
    pub output_size: u64,
}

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
}

/// Locates the bundled `ffmpeg` sidecar executable alongside the app binary
/// (production `.app` bundle or `tauri dev`), or in `src-tauri/binaries/` during `cargo test`.
pub fn resolve_ffmpeg_binary() -> Result<PathBuf, String> {
    let exe_name = if cfg!(windows) {
        "ffmpeg.exe"
    } else {
        "ffmpeg"
    };

    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let bundled = dir.join(exe_name);
            if bundled.exists() {
                return Ok(bundled);
            }
            let triple_name = format!(
                "ffmpeg-{}{}",
                target_triple_suffix(),
                if cfg!(windows) { ".exe" } else { "" }
            );
            let sidecar_sibling = dir.join(&triple_name);
            if sidecar_sibling.exists() {
                return Ok(sidecar_sibling);
            }
        }
    }

    let manifest_bin = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("binaries")
        .join(format!(
            "ffmpeg-{}{}",
            target_triple_suffix(),
            if cfg!(windows) { ".exe" } else { "" }
        ));
    if manifest_bin.exists() {
        return Ok(manifest_bin);
    }

    Err(
        "Bundled ffmpeg sidecar was not found. Run `pnpm fetch:ffmpeg` before building."
            .to_string(),
    )
}

pub fn build_ffmpeg_args(req: &MediaProcessRequest) -> Result<Vec<String>, String> {
    if req.input_path.trim().is_empty() || req.output_path.trim().is_empty() {
        return Err("Missing input or output file path.".to_string());
    }

    let mut args = vec![
        "-y".to_string(),
        "-hide_banner".to_string(),
        "-loglevel".to_string(),
        "error".to_string(),
    ];

    match req.operation.as_str() {
        "compress" => {
            let crf = match req.preset.as_deref().unwrap_or("balanced") {
                "smallest" => "31",
                "best" => "20",
                _ => "26",
            };
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-c:v".into(),
                "libx264".into(),
                "-preset".into(),
                "medium".into(),
                "-crf".into(),
                crf.into(),
                "-c:a".into(),
                "aac".into(),
                "-b:a".into(),
                "128k".into(),
                "-movflags".into(),
                "+faststart".into(),
                req.output_path.clone(),
            ]);
        }
        "convert" => {
            let fmt = req.format.as_deref().unwrap_or("mp4").to_lowercase();
            args.extend(["-i".into(), req.input_path.clone()]);
            match fmt.as_str() {
                "webm" => {
                    args.extend([
                        "-c:v".into(),
                        "libvpx".into(),
                        "-crf".into(),
                        "12".into(),
                        "-b:v".into(),
                        "1M".into(),
                        "-c:a".into(),
                        "libvorbis".into(),
                    ]);
                }
                "mp4" | "mov" | "mkv" => {
                    args.extend([
                        "-c:v".into(),
                        "libx264".into(),
                        "-crf".into(),
                        "23".into(),
                        "-c:a".into(),
                        "aac".into(),
                    ]);
                }
                other => return Err(format!("Unsupported video format: {other}")),
            }
            args.push(req.output_path.clone());
        }
        "trim" => {
            let start = req
                .start_time
                .as_deref()
                .ok_or_else(|| "Missing start time.".to_string())?;
            let end = req
                .end_time
                .as_deref()
                .ok_or_else(|| "Missing end time.".to_string())?;
            args.extend([
                "-ss".into(),
                start.to_string(),
                "-to".into(),
                end.to_string(),
                "-i".into(),
                req.input_path.clone(),
                "-c:v".into(),
                "libx264".into(),
                "-c:a".into(),
                "aac".into(),
                req.output_path.clone(),
            ]);
        }
        "extract-audio" => {
            let fmt = req.format.as_deref().unwrap_or("mp3").to_lowercase();
            args.extend(["-i".into(), req.input_path.clone(), "-vn".into()]);
            match fmt.as_str() {
                "mp3" => args.extend([
                    "-c:a".into(),
                    "libmp3lame".into(),
                    "-q:a".into(),
                    "2".into(),
                ]),
                "m4a" => args.extend(["-c:a".into(), "aac".into(), "-b:a".into(), "192k".into()]),
                "wav" => args.extend(["-c:a".into(), "pcm_s16le".into()]),
                "flac" => args.extend(["-c:a".into(), "flac".into()]),
                other => return Err(format!("Unsupported audio format: {other}")),
            }
            args.push(req.output_path.clone());
        }
        other => return Err(format!("Unsupported media operation: {other}")),
    }

    Ok(args)
}

pub fn run_media_process(req: MediaProcessRequest) -> Result<MediaProcessResult, String> {
    let input_meta = fs::metadata(&req.input_path)
        .map_err(|_| "Could not find the selected media file.".to_string())?;
    let ffmpeg = resolve_ffmpeg_binary()?;
    let args = build_ffmpeg_args(&req)?;

    let output = Command::new(&ffmpeg)
        .args(&args)
        .output()
        .map_err(|e| format!("Could not start bundled ffmpeg: {e}"))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!(
            "Could not process that media file: {}",
            stderr.trim()
        ));
    }

    let out_meta = fs::metadata(&req.output_path)
        .map_err(|_| "Processing finished but output file could not be read.".to_string())?;

    Ok(MediaProcessResult {
        output_path: req.output_path,
        input_size: input_meta.len(),
        output_size: out_meta.len(),
    })
}

#[tauri::command]
pub async fn media_process(req: MediaProcessRequest) -> Result<MediaProcessResult, String> {
    tauri::async_runtime::spawn_blocking(move || run_media_process(req))
        .await
        .map_err(|e| format!("Media worker error: {e}"))?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_expected_ffmpeg_arguments() {
        let compress_args = build_ffmpeg_args(&MediaProcessRequest {
            input_path: "in.mp4".into(),
            output_path: "out.mp4".into(),
            operation: "compress".into(),
            preset: Some("smallest".into()),
            format: None,
            start_time: None,
            end_time: None,
        })
        .unwrap();
        assert!(compress_args.contains(&"31".to_string()));
        assert!(compress_args.contains(&"libx264".to_string()));

        let audio_args = build_ffmpeg_args(&MediaProcessRequest {
            input_path: "in.mp4".into(),
            output_path: "out.mp3".into(),
            operation: "extract-audio".into(),
            preset: None,
            format: Some("mp3".into()),
            start_time: None,
            end_time: None,
        })
        .unwrap();
        assert!(audio_args.contains(&"-vn".to_string()));
        assert!(audio_args.contains(&"libmp3lame".to_string()));
    }

    #[test]
    fn rejects_invalid_media_operations_and_missing_files() {
        assert!(build_ffmpeg_args(&MediaProcessRequest {
            input_path: "in.mp4".into(),
            output_path: "out.mp4".into(),
            operation: "unknown".into(),
            preset: None,
            format: None,
            start_time: None,
            end_time: None,
        })
        .is_err());

        assert!(run_media_process(MediaProcessRequest {
            input_path: "/nonexistent/toolbox-missing-video.mp4".into(),
            output_path: "/tmp/out.mp4".into(),
            operation: "compress".into(),
            preset: Some("balanced".into()),
            format: None,
            start_time: None,
            end_time: None,
        })
        .is_err());
    }

    #[test]
    fn executes_bundled_ffmpeg_on_sample_mp4_fixture() {
        let fixture = Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures/sample.mp4");
        if !fixture.exists() {
            return;
        }
        let dir = tempfile::tempdir().unwrap();
        let out_mp3 = dir.path().join("extracted.mp3");
        let res = run_media_process(MediaProcessRequest {
            input_path: fixture.to_string_lossy().to_string(),
            output_path: out_mp3.to_string_lossy().to_string(),
            operation: "extract-audio".into(),
            preset: None,
            format: Some("mp3".into()),
            start_time: None,
            end_time: None,
        })
        .expect("ffmpeg extract-audio failed");
        assert!(res.output_size > 100);
        assert!(out_mp3.exists());

        let out_mp4 = dir.path().join("compressed.mp4");
        let vid = run_media_process(MediaProcessRequest {
            input_path: fixture.to_string_lossy().to_string(),
            output_path: out_mp4.to_string_lossy().to_string(),
            operation: "compress".into(),
            preset: Some("smallest".into()),
            format: None,
            start_time: None,
            end_time: None,
        })
        .expect("ffmpeg video compress failed");
        assert!(vid.output_size > 100);
        assert!(out_mp4.exists());
    }
}
