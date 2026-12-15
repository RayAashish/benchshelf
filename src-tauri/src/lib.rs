pub mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            commands::files::read_file_bytes,
            commands::files::write_file_bytes,
            commands::files::write_file_unique_bytes,
            commands::files::resolve_unique_output_path,
            commands::files::reveal_in_finder,
            commands::files::get_file_metadata,
            commands::files::zip_create,
            commands::files::zip_inspect,
            commands::files::zip_extract,
            commands::images::process_image,
            commands::images::compress_image_to_size,
            commands::images::set_image_dpi,
            commands::images::convert_heic_to_image,
            commands::images::render_svg_to_image,
            commands::images::extract_gif_frames,
            commands::images::create_gif_from_images,
            commands::images::convert_avif_image,
            commands::images::generate_favicon_pack,
            commands::pdf::qpdf_security,
            commands::pdf::inspect_pdf_structure,
            commands::pdf::extract_pdf_attachments,
            commands::security::sha256_bytes,
            commands::security::sha256_file,
            commands::security::strip_exif,
            commands::media::media_process,
            commands::media::media_probe,
            commands::media::media_cancel,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
