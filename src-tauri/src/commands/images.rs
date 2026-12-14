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
            let keep_aspect = req.keep_aspect.unwrap_or(true);
            let (tw, th) = match (req.width, req.height, keep_aspect) {
                (Some(w), Some(h), false) => (w.max(1), h.max(1)),
                (Some(w), None, true) => {
                    let h =
                        ((orig_h as u64 * w.max(1) as u64) / orig_w.max(1) as u64).max(1) as u32;
                    (w.max(1), h)
                }
                (None, Some(h), true) => {
                    let w =
                        ((orig_w as u64 * h.max(1) as u64) / orig_h.max(1) as u64).max(1) as u32;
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
    let bytes = encode_image(&img, target_format, quality, req.background.as_deref())?;

    Ok(ImageProcessResult {
        bytes,
        width,
        height,
        format: format_label,
    })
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
        })
        .expect("sample.jpg compression failed");
        assert_eq!(res.format, "jpg");
        assert_eq!((res.width, res.height), (64, 64));
        assert!(!res.bytes.is_empty());
    }
}
