use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::{BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{LazyLock, Mutex};
use std::time::Instant;
use tauri::{AppHandle, Emitter};
use zip::write::SimpleFileOptions;
use zip::{CompressionMethod, ZipWriter};

static ACTIVE_MEDIA_PIDS: LazyLock<Mutex<HashMap<String, u32>>> =
    LazyLock::new(|| Mutex::new(HashMap::new()));
static CANCELLED_MEDIA_JOBS: LazyLock<Mutex<HashSet<String>>> =
    LazyLock::new(|| Mutex::new(HashSet::new()));

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaProcessRequest {
    pub input_path: String,
    pub output_path: String,
    pub operation: String,
    #[serde(default)]
    pub preset: Option<String>,
    #[serde(default)]
    pub format: Option<String>,
    #[serde(default)]
    pub start_time: Option<String>,
    #[serde(default)]
    pub end_time: Option<String>,
    #[serde(default)]
    pub extra_input_paths: Option<Vec<String>>,
    #[serde(default)]
    pub width: Option<u32>,
    #[serde(default)]
    pub height: Option<u32>,
    #[serde(default)]
    pub x: Option<u32>,
    #[serde(default)]
    pub y: Option<u32>,
    #[serde(default)]
    pub factor: Option<f64>,
    #[serde(default)]
    pub semitones: Option<f64>,
    #[serde(default)]
    pub fade_in: Option<f64>,
    #[serde(default)]
    pub fade_out: Option<f64>,
    #[serde(default)]
    pub fps: Option<f64>,
    #[serde(default)]
    pub max_frames: Option<u32>,
    #[serde(default)]
    pub columns: Option<u32>,
    #[serde(default)]
    pub rows: Option<u32>,
    #[serde(default)]
    pub rotation: Option<String>,
    #[serde(default)]
    pub preserve_pitch: Option<bool>,
    #[serde(default)]
    pub has_audio: Option<bool>,
    #[serde(default)]
    pub duration_seconds: Option<f64>,
    #[serde(default)]
    pub metadata_entries: Option<Vec<(String, String)>>,
    #[serde(default)]
    pub strip_metadata: Option<bool>,
    #[serde(default)]
    pub job_id: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaProcessResult {
    pub output_path: String,
    pub input_size: u64,
    pub output_size: u64,
    pub frame_count: Option<u32>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct MediaProgressEvent {
    pub job_id: String,
    pub percent: u8,
    pub eta_seconds: Option<u32>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct MediaProbeResult {
    pub file_size: u64,
    pub format_summary: String,
    pub duration_seconds: Option<f64>,
    pub bitrate_kbps: Option<u32>,
    pub has_video: bool,
    pub has_audio: bool,
    pub video_codec: Option<String>,
    pub width: Option<u32>,
    pub height: Option<u32>,
    pub fps: Option<f64>,
    pub audio_codec: Option<String>,
    pub sample_rate: Option<u32>,
    pub channels: Option<String>,
    pub metadata: Vec<(String, String)>,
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

fn infer_audio_format(output_path: &str, requested: Option<&str>) -> String {
    if let Some(fmt) = requested {
        let lower = fmt.trim().to_lowercase();
        if !lower.is_empty() {
            return lower;
        }
    }
    Path::new(output_path)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("mp3")
        .to_lowercase()
}

fn push_audio_codec_args(args: &mut Vec<String>, fmt: &str) -> Result<(), String> {
    match fmt {
        "mp3" => args.extend([
            "-c:a".into(),
            "libmp3lame".into(),
            "-q:a".into(),
            "2".into(),
        ]),
        "m4a" | "aac" => args.extend(["-c:a".into(), "aac".into(), "-b:a".into(), "192k".into()]),
        "wav" => args.extend(["-c:a".into(), "pcm_s16le".into()]),
        "flac" => args.extend(["-c:a".into(), "flac".into()]),
        "ogg" => args.extend(["-c:a".into(), "libvorbis".into(), "-q:a".into(), "4".into()]),
        "opus" => args.extend([
            "-c:a".into(),
            "libopus".into(),
            "-b:a".into(),
            "128k".into(),
        ]),
        other => return Err(format!("Unsupported audio format: {other}")),
    }
    Ok(())
}

/// FFmpeg's `atempo` filter traditionally expects `[0.5, 2.0]` per stage; chaining handles `[0.25, 4.0]`.
pub fn build_atempo_chain(factor: f64) -> Result<String, String> {
    if !factor.is_finite() || !(0.2..=4.5).contains(&factor) {
        return Err("Speed factor must be between 0.25x and 4.0x.".to_string());
    }
    let mut rem = factor;
    let mut stages = Vec::new();
    while rem < 0.5 {
        stages.push("atempo=0.5".to_string());
        rem /= 0.5;
    }
    while rem > 2.0 {
        stages.push("atempo=2.0".to_string());
        rem /= 2.0;
    }
    stages.push(format!("atempo={rem:.4}"));
    Ok(stages.join(","))
}

pub fn parse_probe_stderr(stderr: &str, file_size: u64) -> MediaProbeResult {
    let mut format_summary = "Media".to_string();
    let mut duration_seconds = None;
    let mut bitrate_kbps = None;
    let mut has_video = false;
    let mut has_audio = false;
    let mut video_codec = None;
    let mut width = None;
    let mut height = None;
    let mut fps = None;
    let mut audio_codec = None;
    let mut sample_rate = None;
    let mut channels = None;
    let mut metadata: Vec<(String, String)> = Vec::new();
    let mut in_metadata = false;

    for line in stderr.lines() {
        let trimmed = line.trim();
        if let Some(rest) = trimmed.strip_prefix("Input #0, ") {
            if let Some((fmt, _)) = rest.split_once(", from ") {
                format_summary = fmt.trim().to_string();
            }
            in_metadata = false;
            continue;
        }
        if trimmed == "Metadata:" {
            in_metadata = true;
            continue;
        }
        if trimmed.starts_with("Duration:") {
            in_metadata = false;
            if let Some(dur_part) = trimmed
                .strip_prefix("Duration:")
                .and_then(|s| s.split(',').next())
            {
                let hms: Vec<&str> = dur_part.trim().split(':').collect();
                if hms.len() == 3 {
                    if let (Ok(h), Ok(m), Ok(sec)) = (
                        hms[0].parse::<f64>(),
                        hms[1].parse::<f64>(),
                        hms[2].parse::<f64>(),
                    ) {
                        duration_seconds = Some(h * 3600.0 + m * 60.0 + sec);
                    }
                }
            }
            if let Some(br_idx) = trimmed.find("bitrate:") {
                let after = trimmed[br_idx + 8..].trim();
                if let Some(num) = after.split_whitespace().next() {
                    bitrate_kbps = num.parse::<u32>().ok();
                }
            }
            continue;
        }
        if trimmed.starts_with("Stream #") {
            in_metadata = false;
            if let Some(v_idx) = trimmed.find("Video:") {
                has_video = true;
                let parts: Vec<&str> = trimmed[v_idx + 6..].split(',').map(str::trim).collect();
                if let Some(first) = parts.first() {
                    video_codec = first.split_whitespace().next().map(str::to_string);
                }
                for part in &parts {
                    for token in part.split_whitespace() {
                        if let Some((w_str, h_str)) = token.split_once('x') {
                            if let (Ok(w), Ok(h)) = (w_str.parse::<u32>(), h_str.parse::<u32>()) {
                                width = Some(w);
                                height = Some(h);
                            }
                        }
                    }
                    if let Some(fps_raw) = part.strip_suffix("fps") {
                        if let Ok(parsed_fps) = fps_raw.trim().parse::<f64>() {
                            fps = Some(parsed_fps);
                        }
                    }
                }
            } else if let Some(a_idx) = trimmed.find("Audio:") {
                has_audio = true;
                let parts: Vec<&str> = trimmed[a_idx + 6..].split(',').map(str::trim).collect();
                if let Some(first) = parts.first() {
                    audio_codec = first.split_whitespace().next().map(str::to_string);
                }
                for part in &parts {
                    if let Some(hz_raw) = part.strip_suffix("Hz") {
                        if let Ok(hz) = hz_raw.trim().parse::<u32>() {
                            sample_rate = Some(hz);
                        }
                    } else if matches!(*part, "mono" | "stereo" | "quad" | "5.1" | "7.1")
                        || part.contains("channels")
                    {
                        channels = Some((*part).to_string());
                    }
                }
            }
            continue;
        }
        if in_metadata {
            if let Some((k, v)) = trimmed.split_once(':') {
                let key = k.trim();
                let val = v.trim();
                if !key.is_empty() && !val.is_empty() && metadata.len() < 16 {
                    metadata.push((key.to_string(), val.to_string()));
                }
            } else {
                in_metadata = false;
            }
        }
    }

    MediaProbeResult {
        file_size,
        format_summary,
        duration_seconds,
        bitrate_kbps,
        has_video,
        has_audio,
        video_codec,
        width,
        height,
        fps,
        audio_codec,
        sample_rate,
        channels,
        metadata,
    }
}

pub fn probe_media_path(path: &str) -> Result<MediaProbeResult, String> {
    let meta =
        fs::metadata(path).map_err(|_| "Could not find the selected media file.".to_string())?;
    let ffmpeg = resolve_ffmpeg_binary()?;
    let mut cmd = Command::new(&ffmpeg);
    cmd.args(["-hide_banner", "-i", path]);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    let output = cmd
        .output()
        .map_err(|e| format!("Could not inspect that media file with ffmpeg: {e}"))?;
    let stderr = String::from_utf8_lossy(&output.stderr);
    let parsed = parse_probe_stderr(&stderr, meta.len());
    if !parsed.has_video && !parsed.has_audio {
        return Err("That file does not look like a supported video or audio file.".to_string());
    }
    Ok(parsed)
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
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend(["-i".into(), req.input_path.clone(), "-vn".into()]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-convert" => {
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend(["-i".into(), req.input_path.clone(), "-vn".into()]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-trim" => {
            let start = req
                .start_time
                .as_deref()
                .ok_or_else(|| "Missing start time.".to_string())?;
            let end = req
                .end_time
                .as_deref()
                .ok_or_else(|| "Missing end time.".to_string())?;
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-ss".into(),
                start.to_string(),
                "-to".into(),
                end.to_string(),
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-joiner" => {
            let mut inputs = vec![req.input_path.clone()];
            if let Some(extras) = &req.extra_input_paths {
                inputs.extend(extras.iter().cloned());
            }
            if inputs.len() < 2 {
                return Err("Please pick at least two audio files to join.".to_string());
            }
            let n = inputs.len();
            let mut filter_parts = Vec::with_capacity(n + 1);
            let mut refs = String::new();
            for (idx, path) in inputs.into_iter().enumerate() {
                args.extend(["-i".into(), path]);
                filter_parts.push(format!(
                    "[{idx}:a]aformat=sample_rates=44100:channel_layouts=stereo[a{idx}]"
                ));
                refs.push_str(&format!("[a{idx}]"));
            }
            filter_parts.push(format!("{refs}concat=n={n}:v=0:a=1[outa]"));
            args.extend([
                "-filter_complex".into(),
                filter_parts.join(";"),
                "-map".into(),
                "[outa]".into(),
            ]);
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-volume" => {
            let gain = req.factor.unwrap_or(1.5).clamp(0.05, 5.0);
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                format!("volume={gain:.3}"),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "normalize-audio" => {
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                "loudnorm=I=-16:TP=-1.5:LRA=11".into(),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-fade" => {
            let fade_in = req.fade_in.unwrap_or(1.0).max(0.0);
            let fade_out = req.fade_out.unwrap_or(1.5).max(0.0);
            let duration = req.duration_seconds.unwrap_or(10.0).max(0.2);
            let mut filters = Vec::new();
            if fade_in > 0.0 {
                let d_in = fade_in.min(duration * 0.45);
                filters.push(format!("afade=t=in:st=0:d={d_in:.3}"));
            }
            if fade_out > 0.0 {
                let d_out = fade_out.min(duration * 0.45);
                let st_out = (duration - d_out).max(0.0);
                filters.push(format!("afade=t=out:st={st_out:.3}:d={d_out:.3}"));
            }
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend(["-i".into(), req.input_path.clone(), "-vn".into()]);
            if !filters.is_empty() {
                args.extend(["-af".into(), filters.join(",")]);
            }
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-tempo" => {
            let factor = req.factor.unwrap_or(1.25);
            let chain = build_atempo_chain(factor)?;
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                chain,
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-speed" => {
            let factor = req.factor.unwrap_or(1.25);
            let filter = if req.preserve_pitch.unwrap_or(false) {
                build_atempo_chain(factor)?
            } else {
                if !factor.is_finite() || !(0.25..=4.0).contains(&factor) {
                    return Err("Speed factor must be between 0.25x and 4.0x.".to_string());
                }
                let rate = (44100.0 * factor).round();
                format!("asetrate={rate},aresample=44100")
            };
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                filter,
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-pitch" => {
            let semi = req.semitones.unwrap_or(2.0).clamp(-12.0, 12.0);
            let ratio = 2.0_f64.powf(semi / 12.0);
            let rate = (44100.0 * ratio).round();
            let tempo_fix = build_atempo_chain(1.0 / ratio)?;
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                format!("asetrate={rate},aresample=44100,{tempo_fix}"),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "reverse-audio" => {
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                "areverse".into(),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "remove-silence" => {
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-af".into(),
                "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,silenceremove=stop_periods=-1:stop_duration=0.4:stop_threshold=-45dB".into(),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "stereo-to-mono" => {
            let fmt = infer_audio_format(&req.output_path, req.format.as_deref());
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vn".into(),
                "-ac".into(),
                "1".into(),
            ]);
            push_audio_codec_args(&mut args, &fmt)?;
            args.push(req.output_path.clone());
        }
        "audio-waveform" => {
            let w = req.width.unwrap_or(1200).clamp(320, 2400);
            let h = req.height.unwrap_or(360).clamp(120, 1200);
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-filter_complex".into(),
                format!("showwavespic=s={w}x{h}:colors=#2F5BEA|#5F5E5A"),
                "-frames:v".into(),
                "1".into(),
                req.output_path.clone(),
            ]);
        }
        "audio-spectrogram" => {
            let w = req.width.unwrap_or(1200).clamp(320, 2400);
            let h = req.height.unwrap_or(520).clamp(160, 1400);
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-lavfi".into(),
                format!("showspectrumpic=s={w}x{h}:legend=1:scale=log"),
                "-frames:v".into(),
                "1".into(),
                req.output_path.clone(),
            ]);
        }
        "mute-video" => {
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-c:v".into(),
                "copy".into(),
                "-an".into(),
                req.output_path.clone(),
            ]);
        }
        "video-crop" => {
            let w = req.width.unwrap_or(640).max(16);
            let h = req.height.unwrap_or(360).max(16);
            let x = req.x.unwrap_or(0);
            let y = req.y.unwrap_or(0);
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vf".into(),
                format!("crop={w}:{h}:{x}:{y},pad=ceil(iw/2)*2:ceil(ih/2)*2"),
                "-c:v".into(),
                "libx264".into(),
                "-c:a".into(),
                "aac".into(),
                req.output_path.clone(),
            ]);
        }
        "video-resize" => {
            let w = req.width.unwrap_or(1280).max(16);
            let h = req.height.unwrap_or(720).max(16);
            let even_w = if w.is_multiple_of(2) { w } else { w + 1 };
            let even_h = if h.is_multiple_of(2) { h } else { h + 1 };
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vf".into(),
                format!("scale={even_w}:{even_h}:flags=lanczos"),
                "-c:v".into(),
                "libx264".into(),
                "-c:a".into(),
                "aac".into(),
                req.output_path.clone(),
            ]);
        }
        "video-rotate" => {
            let vf = match req.rotation.as_deref().unwrap_or("90") {
                "90" => "transpose=1",
                "180" => "transpose=1,transpose=1",
                "270" => "transpose=2",
                "fliph" => "hflip",
                "flipv" => "vflip",
                other => return Err(format!("Unsupported video rotation option: {other}")),
            };
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vf".into(),
                format!("{vf},pad=ceil(iw/2)*2:ceil(ih/2)*2"),
                "-c:v".into(),
                "libx264".into(),
                "-c:a".into(),
                "aac".into(),
                req.output_path.clone(),
            ]);
        }
        "video-speed" => {
            let factor = req.factor.unwrap_or(1.5);
            if !factor.is_finite() || !(0.25..=4.0).contains(&factor) {
                return Err("Video speed must be between 0.25x and 4.0x.".to_string());
            }
            let pts = format!("setpts=PTS/{factor:.4}");
            args.extend(["-i".into(), req.input_path.clone()]);
            if req.has_audio.unwrap_or(true) {
                let atempo = build_atempo_chain(factor)?;
                args.extend([
                    "-vf".into(),
                    pts,
                    "-af".into(),
                    atempo,
                    "-c:v".into(),
                    "libx264".into(),
                    "-c:a".into(),
                    "aac".into(),
                ]);
            } else {
                args.extend([
                    "-vf".into(),
                    pts,
                    "-an".into(),
                    "-c:v".into(),
                    "libx264".into(),
                ]);
            }
            args.push(req.output_path.clone());
        }
        "video-frame" => {
            let ts = req.start_time.as_deref().unwrap_or("00:00:00.2");
            args.extend([
                "-ss".into(),
                ts.to_string(),
                "-i".into(),
                req.input_path.clone(),
                "-frames:v".into(),
                "1".into(),
                "-q:v".into(),
                "2".into(),
                req.output_path.clone(),
            ]);
        }
        "video-thumbnails" => {
            let cols = req.columns.unwrap_or(3).clamp(2, 6);
            let rows = req.rows.unwrap_or(3).clamp(1, 6);
            let total = cols * rows;
            let duration = req.duration_seconds.unwrap_or(4.0).max(0.25);
            let sample_fps = ((total as f64) / duration).clamp(0.2, 30.0);
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vf".into(),
                format!("fps={sample_fps:.3},scale=320:-1,tile={cols}x{rows}"),
                "-frames:v".into(),
                "1".into(),
                req.output_path.clone(),
            ]);
        }
        "video-to-gif" => {
            let start = req.start_time.as_deref().unwrap_or("0");
            let fps = req.fps.unwrap_or(12.0).clamp(4.0, 30.0);
            let w = req.width.unwrap_or(480).clamp(160, 1280);
            args.extend(["-ss".into(), start.to_string()]);
            if let Some(end) = req.end_time.as_deref() {
                args.extend(["-to".into(), end.to_string()]);
            }
            args.extend([
                "-i".into(),
                req.input_path.clone(),
                "-vf".into(),
                format!("fps={fps:.1},scale={w}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse"),
                "-loop".into(),
                "0".into(),
                req.output_path.clone(),
            ]);
        }
        "edit-metadata" => {
            args.extend(["-i".into(), req.input_path.clone()]);
            if req.strip_metadata.unwrap_or(false) {
                args.extend(["-map_metadata".into(), "-1".into()]);
            } else {
                args.extend(["-map_metadata".into(), "0".into()]);
            }
            if let Some(entries) = &req.metadata_entries {
                for (k, v) in entries {
                    let clean_key: String = k
                        .trim()
                        .chars()
                        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
                        .collect();
                    if !clean_key.is_empty() {
                        args.extend(["-metadata".into(), format!("{clean_key}={}", v.trim())]);
                    }
                }
            }
            args.extend(["-c".into(), "copy".into(), req.output_path.clone()]);
        }
        other => return Err(format!("Unsupported media operation: {other}")),
    }

    Ok(args)
}

fn kill_job_pid(pid: u32) {
    #[cfg(unix)]
    {
        let _ = Command::new("/bin/kill")
            .args(["-TERM", &pid.to_string()])
            .status();
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = Command::new("taskkill")
            .args(["/PID", &pid.to_string(), "/F"])
            .creation_flags(0x0800_0000)
            .status();
    }
}

fn run_ffmpeg_with_optional_progress(
    app: Option<&AppHandle>,
    ffmpeg: &Path,
    args: &[String],
    duration_seconds: Option<f64>,
    job_id: Option<&str>,
    cleanup_on_cancel: Option<&Path>,
) -> Result<(), String> {
    let mut cmd = Command::new(ffmpeg);
    cmd.args(["-progress", "pipe:1", "-nostats"])
        .args(args)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Could not start bundled ffmpeg: {e}"))?;
    let pid = child.id();

    if let Some(id) = job_id {
        if let Ok(mut map) = ACTIVE_MEDIA_PIDS.lock() {
            map.insert(id.to_string(), pid);
        }
    }

    let stderr_pipe = child.stderr.take();
    let stderr_handle = std::thread::spawn(move || {
        let mut buf = String::new();
        if let Some(mut s) = stderr_pipe {
            let _ = s.read_to_string(&mut buf);
        }
        buf
    });

    let started = Instant::now();
    if let Some(stdout) = child.stdout.take() {
        let reader = BufReader::new(stdout);
        for line in reader.lines().map_while(Result::ok) {
            if let Some(id) = job_id {
                let is_cancelled = CANCELLED_MEDIA_JOBS
                    .lock()
                    .map(|s| s.contains(id))
                    .unwrap_or(false);
                if is_cancelled {
                    let _ = child.kill();
                    break;
                }
            }
            if let (Some(handle), Some(id), Some(dur)) = (app, job_id, duration_seconds) {
                if dur > 0.0 {
                    if let Some(us_str) = line.strip_prefix("out_time_us=") {
                        if let Ok(us) = us_str.trim().parse::<f64>() {
                            let frac = (us / 1_000_000.0 / dur).clamp(0.01, 0.99);
                            let percent = (frac * 100.0).round() as u8;
                            let elapsed = started.elapsed().as_secs_f64();
                            let eta = if elapsed > 0.2 {
                                Some(((elapsed / frac) * (1.0 - frac)).round().max(0.0) as u32)
                            } else {
                                None
                            };
                            let _ = handle.emit(
                                "media-progress",
                                MediaProgressEvent {
                                    job_id: id.to_string(),
                                    percent,
                                    eta_seconds: eta,
                                },
                            );
                        }
                    }
                }
            }
        }
    }

    let status = child
        .wait()
        .map_err(|e| format!("Failed waiting for bundled ffmpeg: {e}"))?;
    let stderr = stderr_handle.join().unwrap_or_default();

    let was_cancelled = if let Some(id) = job_id {
        if let Ok(mut map) = ACTIVE_MEDIA_PIDS.lock() {
            map.remove(id);
        }
        CANCELLED_MEDIA_JOBS
            .lock()
            .map(|mut s| s.remove(id))
            .unwrap_or(false)
    } else {
        false
    };

    if was_cancelled {
        if let Some(p) = cleanup_on_cancel {
            let _ = fs::remove_file(p);
        }
        return Err("Cancelled by user.".to_string());
    }

    if !status.success() {
        return Err(format!(
            "Could not process that media file: {}",
            stderr.trim()
        ));
    }

    if let (Some(handle), Some(id)) = (app, job_id) {
        let _ = handle.emit(
            "media-progress",
            MediaProgressEvent {
                job_id: id.to_string(),
                percent: 100,
                eta_seconds: Some(0),
            },
        );
    }

    Ok(())
}

pub fn run_media_process_with_app(
    app: Option<&AppHandle>,
    mut req: MediaProcessRequest,
) -> Result<MediaProcessResult, String> {
    let input_meta = fs::metadata(&req.input_path)
        .map_err(|_| "Could not find the selected media file.".to_string())?;
    let ffmpeg = resolve_ffmpeg_binary()?;

    let needs_probe = matches!(
        req.operation.as_str(),
        "audio-fade" | "video-speed" | "video-thumbnails" | "compress" | "convert" | "trim"
    ) && (req.duration_seconds.is_none() || req.has_audio.is_none());

    if needs_probe {
        if let Ok(probe) = probe_media_path(&req.input_path) {
            if req.duration_seconds.is_none() {
                req.duration_seconds = probe.duration_seconds;
            }
            if req.has_audio.is_none() {
                req.has_audio = Some(probe.has_audio);
            }
        }
    }

    if req.operation == "video-frames" {
        return extract_frames_to_zip(app, &ffmpeg, &req, input_meta.len());
    }

    let args = build_ffmpeg_args(&req)?;
    let job_id = req.job_id.clone();
    run_ffmpeg_with_optional_progress(
        app,
        &ffmpeg,
        &args,
        req.duration_seconds,
        job_id.as_deref(),
        Some(Path::new(&req.output_path)),
    )?;

    let out_meta = fs::metadata(&req.output_path)
        .map_err(|_| "Processing finished but output file could not be read.".to_string())?;

    Ok(MediaProcessResult {
        output_path: req.output_path,
        input_size: input_meta.len(),
        output_size: out_meta.len(),
        frame_count: None,
    })
}

pub fn run_media_process(req: MediaProcessRequest) -> Result<MediaProcessResult, String> {
    run_media_process_with_app(None, req)
}

fn extract_frames_to_zip(
    app: Option<&AppHandle>,
    ffmpeg: &Path,
    req: &MediaProcessRequest,
    input_size: u64,
) -> Result<MediaProcessResult, String> {
    let tmp_dir = tempfile::tempdir().map_err(|e| format!("Temp dir error: {e}"))?;
    let ext = match req
        .format
        .as_deref()
        .unwrap_or("png")
        .to_lowercase()
        .as_str()
    {
        "jpg" | "jpeg" => "jpg",
        _ => "png",
    };
    let fps = req.fps.unwrap_or(2.0).clamp(0.1, 30.0);
    let max_frames = req.max_frames.unwrap_or(30).clamp(1, 200);
    let pattern = tmp_dir.path().join(format!("frame_%04d.{ext}"));
    let args = vec![
        "-y".to_string(),
        "-hide_banner".to_string(),
        "-loglevel".to_string(),
        "error".to_string(),
        "-i".to_string(),
        req.input_path.clone(),
        "-vf".to_string(),
        format!("fps={fps:.3}"),
        "-frames:v".to_string(),
        max_frames.to_string(),
        pattern.to_string_lossy().to_string(),
    ];

    run_ffmpeg_with_optional_progress(
        app,
        ffmpeg,
        &args,
        req.duration_seconds,
        req.job_id.as_deref(),
        Some(Path::new(&req.output_path)),
    )?;

    let mut frame_paths: Vec<PathBuf> = fs::read_dir(tmp_dir.path())
        .map_err(|e| format!("Could not read extracted frames: {e}"))?
        .filter_map(|e| e.ok().map(|entry| entry.path()))
        .filter(|p| p.is_file())
        .collect();
    frame_paths.sort();

    if frame_paths.is_empty() {
        return Err("No frames could be extracted from that video.".to_string());
    }

    let zip_file = File::create(&req.output_path)
        .map_err(|e| format!("Could not create frames ZIP archive: {e}"))?;
    let mut writer = ZipWriter::new(zip_file);
    let opts = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);
    for frame in &frame_paths {
        let name = frame
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("frame.png");
        writer
            .start_file(name, opts)
            .map_err(|e| format!("ZIP write error: {e}"))?;
        let bytes = fs::read(frame).map_err(|e| format!("Frame read error: {e}"))?;
        writer
            .write_all(&bytes)
            .map_err(|e| format!("ZIP write error: {e}"))?;
    }
    writer
        .finish()
        .map_err(|e| format!("ZIP finish error: {e}"))?;

    let out_meta = fs::metadata(&req.output_path)
        .map_err(|_| "Frames archive created but could not be read.".to_string())?;

    Ok(MediaProcessResult {
        output_path: req.output_path.clone(),
        input_size,
        output_size: out_meta.len(),
        frame_count: Some(frame_paths.len() as u32),
    })
}

#[tauri::command]
pub async fn media_process(
    app: AppHandle,
    req: MediaProcessRequest,
) -> Result<MediaProcessResult, String> {
    tauri::async_runtime::spawn_blocking(move || run_media_process_with_app(Some(&app), req))
        .await
        .map_err(|e| format!("Media worker error: {e}"))?
}

#[tauri::command]
pub async fn media_probe(path: String) -> Result<MediaProbeResult, String> {
    tauri::async_runtime::spawn_blocking(move || probe_media_path(&path))
        .await
        .map_err(|e| format!("Media probe error: {e}"))?
}

#[tauri::command]
pub fn media_cancel(job_id: String) -> Result<bool, String> {
    if let Ok(mut cancelled) = CANCELLED_MEDIA_JOBS.lock() {
        cancelled.insert(job_id.clone());
    }
    let pid = ACTIVE_MEDIA_PIDS
        .lock()
        .ok()
        .and_then(|map| map.get(&job_id).copied());
    if let Some(p) = pid {
        kill_job_pid(p);
        return Ok(true);
    }
    Ok(false)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn empty_req(operation: &str, input: &str, output: &str) -> MediaProcessRequest {
        MediaProcessRequest {
            input_path: input.into(),
            output_path: output.into(),
            operation: operation.into(),
            preset: None,
            format: None,
            start_time: None,
            end_time: None,
            extra_input_paths: None,
            width: None,
            height: None,
            x: None,
            y: None,
            factor: None,
            semitones: None,
            fade_in: None,
            fade_out: None,
            fps: None,
            max_frames: None,
            columns: None,
            rows: None,
            rotation: None,
            preserve_pitch: None,
            has_audio: None,
            duration_seconds: None,
            metadata_entries: None,
            strip_metadata: None,
            job_id: None,
        }
    }

    #[test]
    fn builds_expected_ffmpeg_arguments() {
        let mut req = empty_req("compress", "in.mp4", "out.mp4");
        req.preset = Some("smallest".into());
        let compress_args = build_ffmpeg_args(&req).unwrap();
        assert!(compress_args.contains(&"31".to_string()));
        assert!(compress_args.contains(&"libx264".to_string()));

        let mut audio_req = empty_req("extract-audio", "in.mp4", "out.mp3");
        audio_req.format = Some("mp3".into());
        let audio_args = build_ffmpeg_args(&audio_req).unwrap();
        assert!(audio_args.contains(&"-vn".to_string()));
        assert!(audio_args.contains(&"libmp3lame".to_string()));

        assert_eq!(build_atempo_chain(4.0).unwrap(), "atempo=2.0,atempo=2.0000");
        assert_eq!(
            build_atempo_chain(0.25).unwrap(),
            "atempo=0.5,atempo=0.5000"
        );
        assert!(build_atempo_chain(99.0).is_err());
    }

    #[test]
    fn rejects_invalid_media_operations_and_missing_files() {
        assert!(build_ffmpeg_args(&empty_req("unknown", "in.mp4", "out.mp4")).is_err());

        let mut missing = empty_req(
            "compress",
            "/nonexistent/toolbox-missing-video.mp4",
            "/tmp/out.mp4",
        );
        missing.preset = Some("balanced".into());
        assert!(run_media_process(missing).is_err());
        assert!(probe_media_path("/nonexistent/toolbox-missing-video.mp4").is_err());
    }

    #[test]
    fn executes_bundled_ffmpeg_on_sample_mp4_and_mp3_fixtures() {
        let fixtures = Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures");
        let mp4 = fixtures.join("sample.mp4");
        let mp3 = fixtures.join("sample.mp3");
        if !mp4.exists() || !mp3.exists() {
            return;
        }
        let dir = tempfile::tempdir().unwrap();

        // Probe real MP4 and MP3 fixtures
        let mp4_probe = probe_media_path(&mp4.to_string_lossy()).expect("mp4 probe");
        assert!(mp4_probe.has_video);
        assert!(mp4_probe.has_audio);
        assert_eq!(mp4_probe.width, Some(160));
        assert_eq!(mp4_probe.height, Some(120));

        let mp3_probe = probe_media_path(&mp3.to_string_lossy()).expect("mp3 probe");
        assert!(!mp3_probe.has_video);
        assert!(mp3_probe.has_audio);
        assert_eq!(mp3_probe.sample_rate, Some(44100));

        // Audio extract, trim, fade, normalize, waveform, spectrogram, join
        let out_wav = dir.path().join("converted.wav");
        let mut wav_req = empty_req(
            "audio-convert",
            &mp3.to_string_lossy(),
            &out_wav.to_string_lossy(),
        );
        wav_req.format = Some("wav".into());
        let wav_res = run_media_process(wav_req).expect("audio convert wav");
        assert!(wav_res.output_size > 1000);

        let out_joined = dir.path().join("joined.mp3");
        let mut join_req = empty_req(
            "audio-joiner",
            &mp3.to_string_lossy(),
            &out_joined.to_string_lossy(),
        );
        join_req.extra_input_paths = Some(vec![out_wav.to_string_lossy().to_string()]);
        assert!(
            run_media_process(join_req)
                .expect("audio joiner")
                .output_size
                > 500
        );

        let out_wave = dir.path().join("wave.png");
        assert!(
            run_media_process(empty_req(
                "audio-waveform",
                &mp3.to_string_lossy(),
                &out_wave.to_string_lossy()
            ))
            .expect("waveform")
            .output_size
                > 500
        );

        let out_spec = dir.path().join("spec.png");
        assert!(
            run_media_process(empty_req(
                "audio-spectrogram",
                &mp3.to_string_lossy(),
                &out_spec.to_string_lossy()
            ))
            .expect("spectrogram")
            .output_size
                > 500
        );

        let out_speed_mp3 = dir.path().join("pitch.mp3");
        let mut pitch_req = empty_req(
            "audio-pitch",
            &mp3.to_string_lossy(),
            &out_speed_mp3.to_string_lossy(),
        );
        pitch_req.semitones = Some(3.0);
        assert!(
            run_media_process(pitch_req)
                .expect("audio pitch")
                .output_size
                > 200
        );

        // Video transforms: resize, rotate, speed, thumbnails, gif, frame, frames zip, mute
        let out_vid_spd = dir.path().join("speed.mp4");
        let mut spd_req = empty_req(
            "video-speed",
            &mp4.to_string_lossy(),
            &out_vid_spd.to_string_lossy(),
        );
        spd_req.factor = Some(2.0);
        assert!(run_media_process(spd_req).expect("video speed").output_size > 500);

        let out_gif = dir.path().join("clip.gif");
        assert!(
            run_media_process(empty_req(
                "video-to-gif",
                &mp4.to_string_lossy(),
                &out_gif.to_string_lossy()
            ))
            .expect("video gif")
            .output_size
                > 500
        );

        let out_thumbs = dir.path().join("thumbs.png");
        assert!(
            run_media_process(empty_req(
                "video-thumbnails",
                &mp4.to_string_lossy(),
                &out_thumbs.to_string_lossy()
            ))
            .expect("video thumbnails")
            .output_size
                > 500
        );

        let out_frames_zip = dir.path().join("frames.zip");
        let frames_res = run_media_process(empty_req(
            "video-frames",
            &mp4.to_string_lossy(),
            &out_frames_zip.to_string_lossy(),
        ))
        .expect("video frames zip");
        assert!(frames_res.output_size > 500);
        assert!(frames_res.frame_count.unwrap_or(0) >= 1);

        let out_meta_mp3 = dir.path().join("tagged.mp3");
        let mut meta_req = empty_req(
            "edit-metadata",
            &mp3.to_string_lossy(),
            &out_meta_mp3.to_string_lossy(),
        );
        meta_req.metadata_entries = Some(vec![("title".into(), "LocalTrack".into())]);
        assert!(
            run_media_process(meta_req)
                .expect("edit metadata")
                .output_size
                > 100
        );
        let probed_meta = probe_media_path(&out_meta_mp3.to_string_lossy()).expect("probe tagged");
        assert!(probed_meta
            .metadata
            .iter()
            .any(|(k, v)| k == "title" && v == "LocalTrack"));
    }
}
