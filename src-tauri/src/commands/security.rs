use img_parts::jpeg::{markers, Jpeg};
use img_parts::png::Png;
use img_parts::webp::WebP;
use img_parts::Bytes;
use sha2::{Digest, Sha256};
use std::fs::File;
use std::io::Read;

pub fn hash_sha256_bytes(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    hex::encode(hasher.finalize())
}

pub fn strip_image_metadata(bytes: &[u8], format_hint: Option<&str>) -> Result<Vec<u8>, String> {
    if bytes.is_empty() {
        return Err("That file is empty.".to_string());
    }

    let hint = format_hint.unwrap_or("").to_lowercase();
    let is_jpeg = bytes.starts_with(&[0xFF, 0xD8, 0xFF]) || hint == "jpg" || hint == "jpeg";
    let is_png = bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47]) || hint == "png";
    let is_webp = (bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP")
        || hint == "webp";

    if is_jpeg {
        let mut jpeg = Jpeg::from_bytes(Bytes::copy_from_slice(bytes))
            .map_err(|_| "That file does not look like a valid JPEG photo.".to_string())?;
        jpeg.remove_segments_by_marker(markers::APP1);
        jpeg.remove_segments_by_marker(markers::APP13);
        jpeg.remove_segments_by_marker(markers::COM);
        return Ok(jpeg.encoder().bytes().to_vec());
    }

    if is_png {
        let mut png = Png::from_bytes(Bytes::copy_from_slice(bytes))
            .map_err(|_| "That file does not look like a valid PNG image.".to_string())?;
        png.remove_chunks_by_type(*b"eXIf");
        png.remove_chunks_by_type(*b"tEXt");
        png.remove_chunks_by_type(*b"iTXt");
        png.remove_chunks_by_type(*b"zTXt");
        return Ok(png.encoder().bytes().to_vec());
    }

    if is_webp {
        let mut webp = WebP::from_bytes(Bytes::copy_from_slice(bytes))
            .map_err(|_| "That file does not look like a valid WebP image.".to_string())?;
        webp.remove_chunks_by_id(*b"EXIF");
        webp.remove_chunks_by_id(*b"XMP ");
        return Ok(webp.encoder().bytes().to_vec());
    }

    Err("That file does not look like a supported JPEG, PNG, or WebP photo.".to_string())
}

#[tauri::command]
pub fn sha256_bytes(bytes: Vec<u8>) -> String {
    hash_sha256_bytes(&bytes)
}

#[tauri::command]
pub fn sha256_file(path: String) -> Result<String, String> {
    let mut file = File::open(&path).map_err(|e| format!("Could not open file: {e}"))?;
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 64 * 1024];
    loop {
        let n = file
            .read(&mut buffer)
            .map_err(|e| format!("Could not read file: {e}"))?;
        if n == 0 {
            break;
        }
        hasher.update(&buffer[..n]);
    }
    Ok(hex::encode(hasher.finalize()))
}

#[tauri::command]
pub fn strip_exif(bytes: Vec<u8>, format: Option<String>) -> Result<Vec<u8>, String> {
    strip_image_metadata(&bytes, format.as_deref())
}

#[cfg(test)]
mod tests {
    use super::*;
    use img_parts::jpeg::JpegSegment;

    #[test]
    fn sha256_matches_known_vector() {
        assert_eq!(
            hash_sha256_bytes(b"hello"),
            "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
        );
    }

    #[test]
    fn strips_app1_exif_segment_from_jpeg() {
        // Build a minimal JPEG with an injected APP1 EXIF segment via image crate + img-parts
        let img = image::DynamicImage::new_rgb8(8, 8);
        let mut raw_jpg = Vec::new();
        let mut encoder = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut raw_jpg, 80);
        encoder.encode_image(&img.to_rgb8()).unwrap();

        let mut jpeg = Jpeg::from_bytes(Bytes::copy_from_slice(&raw_jpg)).unwrap();
        jpeg.segments_mut().insert(
            1,
            JpegSegment::new_with_contents(markers::APP1, Bytes::from_static(b"Exif\0\0GPSData")),
        );
        let with_exif = jpeg.encoder().bytes().to_vec();
        assert!(with_exif.windows(7).any(|w| w == b"GPSData"));

        let cleaned = strip_image_metadata(&with_exif, Some("jpg")).unwrap();
        assert!(!cleaned.windows(7).any(|w| w == b"GPSData"));
    }

    #[test]
    fn rejects_invalid_exif_inputs() {
        assert!(strip_image_metadata(&[], None).is_err());
        assert!(strip_image_metadata(b"not an image", None).is_err());
    }
}
