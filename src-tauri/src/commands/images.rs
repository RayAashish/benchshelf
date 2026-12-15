use image::codecs::jpeg::JpegEncoder;
use image::codecs::png::{CompressionType, FilterType as PngFilterType, PngEncoder};
use image::imageops::FilterType;
use image::{DynamicImage, ImageEncoder, ImageFormat, Rgb, RgbImage};
use serde::{Deserialize, Serialize};
use std::io::Cursor;

use super::files::{create_zip_bytes, ZipInputItem};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageProcessRequest {
    pub bytes: Vec<u8>,
    pub operation: String,
    pub format: Option<String>,
    pub quality: Option<u8>,
    pub width: Option<u32>,
    pub height: Option<u32>,
    pub keep_aspect: Option<bool>,
    pub crop_x: Option<u32>,
    pub crop_y: Option<u32>,
    pub crop_width: Option<u32>,
    pub crop_height: Option<u32>,
    pub rotate_action: Option<String>,
    pub background: Option<String>,
    pub fit_mode: Option<String>,
    pub dpi: Option<u32>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CompressToSizeRequest {
    pub bytes: Vec<u8>,
    pub format: Option<String>,
    pub max_bytes: u64,
    pub min_bytes: Option<u64>,
    pub background: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CompressToSizeResult {
    pub bytes: Vec<u8>,
    pub width: u32,
    pub height: u32,
    pub format: String,
    pub quality: u8,
    pub downscaled: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SetDpiRequest {
    pub bytes: Vec<u8>,
    pub dpi: u32,
    pub resample: bool,
    pub old_dpi: Option<u32>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageProcessResult {
    pub bytes: Vec<u8>,
    pub width: u32,
    pub height: u32,
    pub format: String,
}

fn parse_target_format(
    fmt: Option<&str>,
    fallback: ImageFormat,
) -> Result<(ImageFormat, String), String> {
    match fmt.map(|s| s.to_lowercase()).as_deref() {
        Some("jpg") | Some("jpeg") => Ok((ImageFormat::Jpeg, "jpg".to_string())),
        Some("png") => Ok((ImageFormat::Png, "png".to_string())),
        Some("webp") => Ok((ImageFormat::WebP, "webp".to_string())),
        Some("bmp") => Ok((ImageFormat::Bmp, "bmp".to_string())),
        Some("gif") => Ok((ImageFormat::Gif, "gif".to_string())),
        None => {
            let label = match fallback {
                ImageFormat::Jpeg => "jpg",
                ImageFormat::Png => "png",
                ImageFormat::WebP => "webp",
                ImageFormat::Bmp => "bmp",
                ImageFormat::Gif => "gif",
                _ => "png",
            };
            Ok((fallback, label.to_string()))
        }
        Some(other) => Err(format!("Unsupported output format: {other}")),
    }
}

fn parse_hex_rgb(hex: Option<&str>) -> [u8; 3] {
    let clean = hex.unwrap_or("#FFFFFF").trim().trim_start_matches('#');
    if clean.len() == 6 {
        if let (Ok(r), Ok(g), Ok(b)) = (
            u8::from_str_radix(&clean[0..2], 16),
            u8::from_str_radix(&clean[2..4], 16),
            u8::from_str_radix(&clean[4..6], 16),
        ) {
            return [r, g, b];
        }
    }
    [255, 255, 255]
}

fn flatten_alpha(img: &DynamicImage, bg: [u8; 3]) -> RgbImage {
    let rgba = img.to_rgba8();
    let (w, h) = rgba.dimensions();
    let mut out = RgbImage::new(w, h);
    for (x, y, px) in rgba.enumerate_pixels() {
        let a = px[3] as f32 / 255.0;
        let inv = 1.0 - a;
        let r = (px[0] as f32 * a + bg[0] as f32 * inv).round() as u8;
        let g = (px[1] as f32 * a + bg[1] as f32 * inv).round() as u8;
        let b = (px[2] as f32 * a + bg[2] as f32 * inv).round() as u8;
        out.put_pixel(x, y, Rgb([r, g, b]));
    }
    out
}

fn encode_image(
    img: &DynamicImage,
    format: ImageFormat,
    quality: u8,
    bg_hex: Option<&str>,
) -> Result<Vec<u8>, String> {
    let mut out = Vec::new();
    match format {
        ImageFormat::Jpeg => {
            let rgb = flatten_alpha(img, parse_hex_rgb(bg_hex));
            let q = quality.clamp(10, 100);
            let mut encoder = JpegEncoder::new_with_quality(&mut out, q);
            encoder
                .encode_image(&rgb)
                .map_err(|e| format!("Could not encode JPEG: {e}"))?;
        }
        ImageFormat::Png => {
            let rgba = img.to_rgba8();
            let comp = if quality <= 55 {
                CompressionType::Best
            } else {
                CompressionType::Default
            };
            let encoder = PngEncoder::new_with_quality(&mut out, comp, PngFilterType::Adaptive);
            encoder
                .write_image(
                    rgba.as_raw(),
                    rgba.width(),
                    rgba.height(),
                    image::ExtendedColorType::Rgba8,
                )
                .map_err(|e| format!("Could not encode PNG: {e}"))?;
        }
        _ => {
            let mut cursor = Cursor::new(&mut out);
            img.write_to(&mut cursor, format)
                .map_err(|e| format!("Could not encode image: {e}"))?;
        }
    }
    Ok(out)
}

fn ieee_crc32(data: &[u8]) -> u32 {
    let mut crc = 0xFFFF_FFFFu32;
    for &b in data {
        crc ^= b as u32;
        for _ in 0..8 {
            crc = if (crc & 1) != 0 {
                0xEDB8_8320u32 ^ (crc >> 1)
            } else {
                crc >> 1
            };
        }
    }
    !crc
}

/// Inserts or updates a JFIF APP0 segment with DPI units (`1`) and `(dpi, dpi)` density.
pub fn inject_jpeg_dpi(jpeg: &[u8], dpi: u32) -> Vec<u8> {
    let d = dpi.clamp(1, u16::MAX as u32) as u16;
    if jpeg.len() < 4 || jpeg[0] != 0xFF || jpeg[1] != 0xD8 {
        return jpeg.to_vec();
    }
    let mut pos = 2usize;
    while pos + 4 <= jpeg.len() && jpeg[pos] == 0xFF {
        let marker = jpeg[pos + 1];
        if marker == 0xD9 || marker == 0xDA {
            break;
        }
        if marker == 0x00 || (0xD0..=0xD8).contains(&marker) {
            pos += 2;
            continue;
        }
        let seg_len = u16::from_be_bytes([jpeg[pos + 2], jpeg[pos + 3]]) as usize;
        if seg_len < 2 || pos + 2 + seg_len > jpeg.len() {
            break;
        }
        if marker == 0xE0 && seg_len >= 16 && &jpeg[pos + 4..pos + 9] == b"JFIF\0" {
            let mut out = jpeg.to_vec();
            out[pos + 11] = 1; // pixels per inch
            let [x0, x1] = d.to_be_bytes();
            out[pos + 12] = x0;
            out[pos + 13] = x1;
            out[pos + 14] = x0;
            out[pos + 15] = x1;
            return out;
        }
        pos += 2 + seg_len;
    }

    let [d0, d1] = d.to_be_bytes();
    let app0: [u8; 18] = [
        0xFF, 0xE0, 0x00, 0x10, b'J', b'F', b'I', b'F', 0x00, 0x01, 0x01, 0x01, d0, d1, d0, d1, 0,
        0,
    ];
    let mut out = Vec::with_capacity(jpeg.len() + app0.len());
    out.extend_from_slice(&jpeg[..2]);
    out.extend_from_slice(&app0);
    out.extend_from_slice(&jpeg[2..]);
    out
}

/// Inserts or replaces a PNG `pHYs` chunk encoding exact pixels-per-meter for `dpi`.
pub fn inject_png_dpi(png: &[u8], dpi: u32) -> Vec<u8> {
    const PNG_SIG: [u8; 8] = [137, 80, 78, 71, 13, 10, 26, 10];
    if png.len() < 33 || png[..8] != PNG_SIG {
        return png.to_vec();
    }
    let ppm = ((dpi.clamp(1, 2400) as f64) / 0.0254).round() as u32;
    let mut phys_data = Vec::with_capacity(9);
    phys_data.extend_from_slice(&ppm.to_be_bytes());
    phys_data.extend_from_slice(&ppm.to_be_bytes());
    phys_data.push(1); // meter

    let mut crc_input = Vec::with_capacity(13);
    crc_input.extend_from_slice(b"pHYs");
    crc_input.extend_from_slice(&phys_data);
    let crc = ieee_crc32(&crc_input);

    let mut phys_chunk = Vec::with_capacity(21);
    phys_chunk.extend_from_slice(&(9u32).to_be_bytes());
    phys_chunk.extend_from_slice(b"pHYs");
    phys_chunk.extend_from_slice(&phys_data);
    phys_chunk.extend_from_slice(&crc.to_be_bytes());

    let mut out = Vec::with_capacity(png.len() + 21);
    out.extend_from_slice(&PNG_SIG);
    let mut pos = 8usize;
    let mut inserted = false;
    while pos + 12 <= png.len() {
        let len = u32::from_be_bytes([png[pos], png[pos + 1], png[pos + 2], png[pos + 3]]) as usize;
        let chunk_end = pos + 12 + len;
        if chunk_end > png.len() {
            return png.to_vec();
        }
        let ctype = &png[pos + 4..pos + 8];
        if ctype == b"pHYs" {
            pos = chunk_end;
            continue;
        }
        if !inserted && ctype == b"IDAT" {
            out.extend_from_slice(&phys_chunk);
            inserted = true;
        }
        out.extend_from_slice(&png[pos..chunk_end]);
        pos = chunk_end;
    }
    out
}

fn apply_dpi_metadata(bytes: Vec<u8>, format: ImageFormat, dpi: Option<u32>) -> Vec<u8> {
    let Some(d) = dpi else {
        return bytes;
    };
    match format {
        ImageFormat::Jpeg => inject_jpeg_dpi(&bytes, d),
        ImageFormat::Png => inject_png_dpi(&bytes, d),
        _ => bytes,
    }
}

pub fn run_image_process(req: ImageProcessRequest) -> Result<ImageProcessResult, String> {
    if req.bytes.is_empty() {
        return Err("That image file is empty.".to_string());
    }
    let guessed = image::guess_format(&req.bytes)
        .map_err(|_| "That file does not look like a supported image.".to_string())?;
    let mut img = image::load_from_memory(&req.bytes)
        .map_err(|_| "Could not decode that image file.".to_string())?;

    let (target_format, format_label) = parse_target_format(req.format.as_deref(), guessed)?;
    let quality = req.quality.unwrap_or(82);

    img = match req.operation.as_str() {
        "compress" | "convert" => img,
        "resize" => {
            let orig_w = img.width();
            let orig_h = img.height();
            let fit_mode = req.fit_mode.as_deref().unwrap_or("fit");
            let keep_aspect = req.keep_aspect.unwrap_or(true);
            if fit_mode == "fill" {
                let tw = req.width.unwrap_or(orig_w).max(1);
                let th = req.height.unwrap_or(orig_h).max(1);
                img.resize_to_fill(tw, th, FilterType::Lanczos3)
            } else {
                let (tw, th) = match (req.width, req.height, keep_aspect && fit_mode != "stretch") {
                    (Some(w), Some(h), false) => (w.max(1), h.max(1)),
                    (Some(w), None, true) => {
                        let h = ((orig_h as u64 * w.max(1) as u64) / orig_w.max(1) as u64).max(1)
                            as u32;
                        (w.max(1), h)
                    }
                    (None, Some(h), true) => {
                        let w = ((orig_w as u64 * h.max(1) as u64) / orig_h.max(1) as u64).max(1)
                            as u32;
                        (w, h.max(1))
                    }
                    (Some(w), Some(h), true) => {
                        let scale = (w as f64 / orig_w as f64).min(h as f64 / orig_h as f64);
                        (
                            ((orig_w as f64 * scale).round() as u32).max(1),
                            ((orig_h as f64 * scale).round() as u32).max(1),
                        )
                    }
                    _ => (orig_w, orig_h),
                };
                img.resize_exact(tw, th, FilterType::Lanczos3)
            }
        }
        "crop" => {
            let x = req.crop_x.unwrap_or(0).min(img.width().saturating_sub(1));
            let y = req.crop_y.unwrap_or(0).min(img.height().saturating_sub(1));
            let max_w = img.width().saturating_sub(x).max(1);
            let max_h = img.height().saturating_sub(y).max(1);
            let cw = req.crop_width.unwrap_or(max_w).clamp(1, max_w);
            let ch = req.crop_height.unwrap_or(max_h).clamp(1, max_h);
            img.crop_imm(x, y, cw, ch)
        }
        "rotate" => match req.rotate_action.as_deref().unwrap_or("cw90") {
            "cw90" => img.rotate90(),
            "ccw90" => img.rotate270(),
            "180" => img.rotate180(),
            "flip-h" => img.fliph(),
            "flip-v" => img.flipv(),
            other => return Err(format!("Unsupported rotate action: {other}")),
        },
        other => return Err(format!("Unsupported image operation: {other}")),
    };

    let width = img.width();
    let height = img.height();
    let encoded = encode_image(&img, target_format, quality, req.background.as_deref())?;
    let bytes = apply_dpi_metadata(encoded, target_format, req.dpi);

    Ok(ImageProcessResult {
        bytes,
        width,
        height,
        format: format_label,
    })
}

pub fn run_compress_to_size(req: CompressToSizeRequest) -> Result<CompressToSizeResult, String> {
    if req.bytes.is_empty() {
        return Err("That image file is empty.".to_string());
    }
    if req.max_bytes < 512 {
        return Err(
            "Target size is too small for any valid image file. Try at least 2 KB.".to_string(),
        );
    }
    if let Some(min_b) = req.min_bytes {
        if min_b > req.max_bytes {
            return Err("Minimum size must be smaller than the maximum size.".to_string());
        }
    }

    let guessed = image::guess_format(&req.bytes)
        .map_err(|_| "That file does not look like a supported image.".to_string())?;
    let img = image::load_from_memory(&req.bytes)
        .map_err(|_| "Could not decode that image file.".to_string())?;
    let (target_format, format_label) = parse_target_format(req.format.as_deref(), guessed)?;
    let orig_w = img.width();
    let orig_h = img.height();

    // Try progressive scales (1.0 first, then gentle downscales if needed)
    let scales = [1.0f64, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.22, 0.15];
    let mut smallest_seen: Option<usize> = None;

    for (idx, &scale) in scales.iter().enumerate() {
        let candidate_img = if idx == 0 {
            img.clone()
        } else {
            let nw = ((orig_w as f64 * scale).round() as u32).max(16);
            let nh = ((orig_h as f64 * scale).round() as u32).max(16);
            img.resize_exact(nw, nh, FilterType::Lanczos3)
        };

        if matches!(target_format, ImageFormat::Jpeg) {
            let mut low: u8 = 12;
            let mut high: u8 = 96;
            let mut best: Option<(Vec<u8>, u8)> = None;
            while low <= high {
                let mid = low + (high - low) / 2;
                let enc = encode_image(
                    &candidate_img,
                    target_format,
                    mid,
                    req.background.as_deref(),
                )?;
                let len = enc.len() as u64;
                smallest_seen = Some(smallest_seen.map_or(enc.len(), |s| s.min(enc.len())));
                if len <= req.max_bytes {
                    best = Some((enc, mid));
                    low = mid + 1;
                } else {
                    if mid == 0 {
                        break;
                    }
                    high = mid - 1;
                }
            }
            if let Some((bytes, q)) = best {
                if let Some(min_b) = req.min_bytes {
                    if (bytes.len() as u64) < min_b && idx == 0 {
                        // Already tried max quality 96; try lossless/quality 100
                        let q100 = encode_image(
                            &candidate_img,
                            target_format,
                            100,
                            req.background.as_deref(),
                        )?;
                        if (q100.len() as u64) <= req.max_bytes {
                            return Ok(CompressToSizeResult {
                                bytes: q100,
                                width: candidate_img.width(),
                                height: candidate_img.height(),
                                format: format_label,
                                quality: 100,
                                downscaled: false,
                            });
                        }
                    }
                }
                return Ok(CompressToSizeResult {
                    bytes,
                    width: candidate_img.width(),
                    height: candidate_img.height(),
                    format: format_label,
                    quality: q,
                    downscaled: idx > 0,
                });
            }
        } else {
            let enc = encode_image(&candidate_img, target_format, 40, req.background.as_deref())?;
            smallest_seen = Some(smallest_seen.map_or(enc.len(), |s| s.min(enc.len())));
            if (enc.len() as u64) <= req.max_bytes {
                return Ok(CompressToSizeResult {
                    bytes: enc,
                    width: candidate_img.width(),
                    height: candidate_img.height(),
                    format: format_label,
                    quality: 82,
                    downscaled: idx > 0,
                });
            }
        }
    }

    let floor_kb = (smallest_seen.unwrap_or(0) as f64 / 1024.0).max(0.1);
    Err(format!(
        "Could not compress below {:.1} KB. Even downscaled, the smallest valid {format_label} is {floor_kb:.1} KB. Try switching output format to JPG or increasing the size limit.",
        req.max_bytes as f64 / 1024.0
    ))
}

pub fn run_set_image_dpi(req: SetDpiRequest) -> Result<ImageProcessResult, String> {
    if req.bytes.is_empty() {
        return Err("That image file is empty.".to_string());
    }
    if req.dpi == 0 || req.dpi > 2400 {
        return Err("Please choose a DPI between 1 and 2400.".to_string());
    }
    let guessed = image::guess_format(&req.bytes)
        .map_err(|_| "That file does not look like a supported image.".to_string())?;
    let mut img = image::load_from_memory(&req.bytes)
        .map_err(|_| "Could not decode that image file.".to_string())?;

    if !req.resample {
        let out_bytes = match guessed {
            ImageFormat::Jpeg => inject_jpeg_dpi(&req.bytes, req.dpi),
            ImageFormat::Png => inject_png_dpi(&req.bytes, req.dpi),
            other => {
                let encoded = encode_image(&img, ImageFormat::Png, 90, None)?;
                let _ = other;
                return Ok(ImageProcessResult {
                    bytes: inject_png_dpi(&encoded, req.dpi),
                    width: img.width(),
                    height: img.height(),
                    format: "png".to_string(),
                });
            }
        };
        let (_, label) = parse_target_format(None, guessed)?;
        return Ok(ImageProcessResult {
            bytes: out_bytes,
            width: img.width(),
            height: img.height(),
            format: label,
        });
    }

    let base_dpi = req.old_dpi.unwrap_or(72).max(1) as f64;
    let factor = req.dpi as f64 / base_dpi;
    let nw = ((img.width() as f64 * factor).round() as u32).clamp(1, 16000);
    let nh = ((img.height() as f64 * factor).round() as u32).clamp(1, 16000);
    img = img.resize_exact(nw, nh, FilterType::Lanczos3);

    let (target_format, label) = match guessed {
        ImageFormat::Jpeg => (ImageFormat::Jpeg, "jpg".to_string()),
        _ => (ImageFormat::Png, "png".to_string()),
    };
    let encoded = encode_image(&img, target_format, 90, None)?;
    Ok(ImageProcessResult {
        bytes: apply_dpi_metadata(encoded, target_format, Some(req.dpi)),
        width: img.width(),
        height: img.height(),
        format: label,
    })
}

pub fn run_convert_heic(
    bytes: &[u8],
    format: &str,
    quality: u8,
) -> Result<ImageProcessResult, String> {
    if bytes.is_empty() {
        return Err("That HEIC file is empty.".to_string());
    }
    #[cfg(target_os = "macos")]
    {
        let target_ext = match format.to_lowercase().as_str() {
            "png" => "png",
            _ => "jpg",
        };
        let sips_fmt = if target_ext == "png" { "png" } else { "jpeg" };
        let tmp_dir =
            tempfile::tempdir().map_err(|e| format!("Could not prepare temp folder: {e}"))?;
        let in_path = tmp_dir.path().join("input.heic");
        let out_path = tmp_dir.path().join(format!("output.{target_ext}"));
        std::fs::write(&in_path, bytes).map_err(|e| format!("Could not stage HEIC input: {e}"))?;

        let mut cmd = std::process::Command::new("/usr/bin/sips");
        cmd.args(["-s", "format", sips_fmt]);
        if sips_fmt == "jpeg" {
            cmd.args(["-s", "formatOptions", &quality.clamp(10, 100).to_string()]);
        }
        cmd.arg(&in_path);
        cmd.arg("--out");
        cmd.arg(&out_path);

        let output = cmd
            .output()
            .map_err(|e| format!("Could not invoke macOS image converter: {e}"))?;
        if !output.status.success() || !out_path.exists() {
            return Err("That file does not look like a valid HEIC photo.".to_string());
        }
        let out_bytes =
            std::fs::read(&out_path).map_err(|e| format!("Could not read converted image: {e}"))?;
        let dims = image::image_dimensions(&out_path)
            .or_else(|_| image::load_from_memory(&out_bytes).map(|i| (i.width(), i.height())))
            .unwrap_or((0, 0));
        Ok(ImageProcessResult {
            bytes: out_bytes,
            width: dims.0,
            height: dims.1,
            format: target_ext.to_string(),
        })
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (format, quality);
        Err("Native HEIC decoding via ImageIO is only enabled on macOS.".to_string())
    }
}

fn encode_ico_from_pngs(entries: &[(u32, Vec<u8>)]) -> Vec<u8> {
    let count = entries.len() as u16;
    let mut out = Vec::new();
    out.extend_from_slice(&0u16.to_le_bytes());
    out.extend_from_slice(&1u16.to_le_bytes());
    out.extend_from_slice(&count.to_le_bytes());

    let mut offset = 6u32 + (entries.len() as u32) * 16;
    for (size, png) in entries {
        let dim = if *size >= 256 { 0u8 } else { *size as u8 };
        out.push(dim);
        out.push(dim);
        out.push(0);
        out.push(0);
        out.extend_from_slice(&1u16.to_le_bytes());
        out.extend_from_slice(&32u16.to_le_bytes());
        out.extend_from_slice(&(png.len() as u32).to_le_bytes());
        out.extend_from_slice(&offset.to_le_bytes());
        offset += png.len() as u32;
    }
    for (_, png) in entries {
        out.extend_from_slice(png);
    }
    out
}

pub fn build_favicon_pack(bytes: &[u8]) -> Result<Vec<u8>, String> {
    if bytes.is_empty() {
        return Err("That image file is empty.".to_string());
    }
    let img = image::load_from_memory(bytes)
        .map_err(|_| "That file does not look like a supported image.".to_string())?;

    let sizes = [16u32, 32, 48, 180, 192, 512];
    let mut pngs: Vec<(u32, Vec<u8>)> = Vec::with_capacity(sizes.len());
    for size in sizes {
        let resized = img.resize_exact(size, size, FilterType::Lanczos3);
        let encoded = encode_image(&resized, ImageFormat::Png, 85, None)?;
        pngs.push((size, encoded));
    }

    let ico = encode_ico_from_pngs(&pngs[0..3]);
    let manifest = serde_json::json!({
        "name": "Website",
        "short_name": "Site",
        "icons": [
            { "src": "/android-chrome-192x192.png", "sizes": "192x192", "type": "image/png" },
            { "src": "/android-chrome-512x512.png", "sizes": "512x512", "type": "image/png" }
        ],
        "theme_color": "#ffffff",
        "background_color": "#ffffff",
        "display": "standalone"
    })
    .to_string();

    let items = vec![
        ZipInputItem {
            name: "favicon.ico".to_string(),
            bytes: ico,
        },
        ZipInputItem {
            name: "favicon-16x16.png".to_string(),
            bytes: pngs[0].1.clone(),
        },
        ZipInputItem {
            name: "favicon-32x32.png".to_string(),
            bytes: pngs[1].1.clone(),
        },
        ZipInputItem {
            name: "favicon-48x48.png".to_string(),
            bytes: pngs[2].1.clone(),
        },
        ZipInputItem {
            name: "apple-touch-icon.png".to_string(),
            bytes: pngs[3].1.clone(),
        },
        ZipInputItem {
            name: "android-chrome-192x192.png".to_string(),
            bytes: pngs[4].1.clone(),
        },
        ZipInputItem {
            name: "android-chrome-512x512.png".to_string(),
            bytes: pngs[5].1.clone(),
        },
        ZipInputItem {
            name: "site.webmanifest".to_string(),
            bytes: manifest.into_bytes(),
        },
    ];

    create_zip_bytes(&items, "balanced")
}

#[tauri::command]
pub fn process_image(req: ImageProcessRequest) -> Result<ImageProcessResult, String> {
    run_image_process(req)
}

#[tauri::command]
pub fn generate_favicon_pack(bytes: Vec<u8>) -> Result<Vec<u8>, String> {
    build_favicon_pack(&bytes)
}

#[tauri::command]
pub fn compress_image_to_size(req: CompressToSizeRequest) -> Result<CompressToSizeResult, String> {
    run_compress_to_size(req)
}

#[tauri::command]
pub fn set_image_dpi(req: SetDpiRequest) -> Result<ImageProcessResult, String> {
    run_set_image_dpi(req)
}

#[tauri::command]
pub fn convert_heic_to_image(
    bytes: Vec<u8>,
    format: String,
    quality: u8,
) -> Result<ImageProcessResult, String> {
    run_convert_heic(&bytes, &format, quality)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::commands::files::inspect_zip_bytes;
    use image::RgbaImage;

    fn make_sample_png(w: u32, h: u32) -> Vec<u8> {
        let mut img = RgbaImage::new(w, h);
        for (x, y, px) in img.enumerate_pixels_mut() {
            *px = image::Rgba([(x % 255) as u8, (y % 255) as u8, 200, 255]);
        }
        let dyn_img = DynamicImage::ImageRgba8(img);
        encode_image(&dyn_img, ImageFormat::Png, 85, None).unwrap()
    }

    #[test]
    fn resizes_crops_rotates_and_converts_images() {
        let png = make_sample_png(120, 80);

        let resized = run_image_process(ImageProcessRequest {
            bytes: png.clone(),
            operation: "resize".to_string(),
            format: Some("png".to_string()),
            quality: None,
            width: Some(60),
            height: None,
            keep_aspect: Some(true),
            crop_x: None,
            crop_y: None,
            crop_width: None,
            crop_height: None,
            rotate_action: None,
            background: None,
            fit_mode: None,
            dpi: None,
        })
        .unwrap();
        assert_eq!((resized.width, resized.height), (60, 40));

        let rotated = run_image_process(ImageProcessRequest {
            bytes: png.clone(),
            operation: "rotate".to_string(),
            format: Some("jpg".to_string()),
            quality: Some(80),
            width: None,
            height: None,
            keep_aspect: None,
            crop_x: None,
            crop_y: None,
            crop_width: None,
            crop_height: None,
            rotate_action: Some("cw90".to_string()),
            background: Some("#FFFFFF".to_string()),
            fit_mode: None,
            dpi: None,
        })
        .unwrap();
        assert_eq!((rotated.width, rotated.height), (80, 120));
        assert_eq!(rotated.format, "jpg");
        assert_eq!(&rotated.bytes[0..2], &[0xFF, 0xD8]);

        let cropped = run_image_process(ImageProcessRequest {
            bytes: png,
            operation: "crop".to_string(),
            format: Some("webp".to_string()),
            quality: Some(80),
            width: None,
            height: None,
            keep_aspect: None,
            crop_x: Some(10),
            crop_y: Some(10),
            crop_width: Some(40),
            crop_height: Some(30),
            rotate_action: None,
            background: None,
            fit_mode: None,
            dpi: None,
        })
        .unwrap();
        assert_eq!((cropped.width, cropped.height), (40, 30));
        assert_eq!(cropped.format, "webp");
    }

    #[test]
    fn builds_valid_favicon_zip_pack() {
        let png = make_sample_png(64, 64);
        let zip_bytes = build_favicon_pack(&png).unwrap();
        let entries = inspect_zip_bytes(&zip_bytes).unwrap();
        let names: Vec<_> = entries.into_iter().map(|e| e.name).collect();
        assert!(names.contains(&"favicon.ico".to_string()));
        assert!(names.contains(&"apple-touch-icon.png".to_string()));
        assert!(names.contains(&"site.webmanifest".to_string()));
    }

    #[test]
    fn rejects_empty_and_corrupt_image_inputs() {
        assert!(build_favicon_pack(&[]).is_err());
        assert!(build_favicon_pack(b"not an image").is_err());
    }

    #[test]
    fn compresses_real_sample_jpg_fixture() {
        let fixture = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures/sample.jpg");
        if !fixture.exists() {
            return;
        }
        let bytes = std::fs::read(fixture).unwrap();
        let res = run_image_process(ImageProcessRequest {
            bytes,
            operation: "compress".to_string(),
            format: Some("jpg".to_string()),
            quality: Some(55),
            width: None,
            height: None,
            keep_aspect: None,
            crop_x: None,
            crop_y: None,
            crop_width: None,
            crop_height: None,
            rotate_action: None,
            background: None,
            fit_mode: None,
            dpi: None,
        })
        .expect("sample.jpg compression failed");
        assert_eq!(res.format, "jpg");
        assert_eq!((res.width, res.height), (64, 64));
        assert!(!res.bytes.is_empty());
    }

    #[test]
    fn embeds_dpi_metadata_and_compresses_to_target_size() {
        let mut img = RgbaImage::new(240, 240);
        for (x, y, px) in img.enumerate_pixels_mut() {
            *px = image::Rgba([((x * 3) % 255) as u8, ((y * 5) % 255) as u8, 120, 255]);
        }
        let png = encode_image(&DynamicImage::ImageRgba8(img), ImageFormat::Png, 85, None).unwrap();

        let exact_jpg = run_image_process(ImageProcessRequest {
            bytes: png.clone(),
            operation: "resize".to_string(),
            format: Some("jpg".to_string()),
            quality: Some(85),
            width: Some(180),
            height: Some(120),
            keep_aspect: Some(true),
            crop_x: None,
            crop_y: None,
            crop_width: None,
            crop_height: None,
            rotate_action: None,
            background: Some("#FFFFFF".to_string()),
            fit_mode: Some("fill".to_string()),
            dpi: Some(300),
        })
        .unwrap();
        assert_eq!((exact_jpg.width, exact_jpg.height), (180, 120));
        // Verify JFIF APP0 DPI = 300 (0x01, 0x2C)
        assert_eq!(exact_jpg.bytes[2..4], [0xFF, 0xE0]);
        assert_eq!(exact_jpg.bytes[13], 1);
        assert_eq!(
            u16::from_be_bytes([exact_jpg.bytes[14], exact_jpg.bytes[15]]),
            300
        );

        let dpi_png = run_set_image_dpi(SetDpiRequest {
            bytes: png.clone(),
            dpi: 300,
            resample: false,
            old_dpi: Some(72),
        })
        .unwrap();
        assert_eq!((dpi_png.width, dpi_png.height), (240, 240));
        assert!(dpi_png.bytes.windows(4).any(|w| w == b"pHYs"));

        let compressed = run_compress_to_size(CompressToSizeRequest {
            bytes: png,
            format: Some("jpg".to_string()),
            max_bytes: 5 * 1024,
            min_bytes: None,
            background: Some("#FFFFFF".to_string()),
        })
        .unwrap();
        assert!(compressed.bytes.len() <= 5 * 1024);
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn converts_real_heic_fixture_to_jpeg() {
        let fixture = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .unwrap()
            .join("tests/fixtures/sample.heic");
        if !fixture.exists() {
            return;
        }
        let heic_bytes = std::fs::read(fixture).unwrap();
        let converted = run_convert_heic(&heic_bytes, "jpg", 88).expect("heic convert failed");
        assert_eq!(converted.format, "jpg");
        assert_eq!(&converted.bytes[0..2], &[0xFF, 0xD8]);
        assert_eq!((converted.width, converted.height), (64, 64));
    }
}
