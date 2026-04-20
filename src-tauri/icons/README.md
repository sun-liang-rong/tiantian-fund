# Tauri Icons Placeholder

This directory should contain the following icon files:

- `32x32.png` - 32x32 pixels
- `128x128.png` - 128x128 pixels  
- `128x128@2x.png` - 256x256 pixels (for high DPI)
- `icon.icns` - macOS icon bundle
- `icon.ico` - Windows icon
- `icon.png` - Template icon for system tray

## How to generate icons

1. Create a base icon image (1024x1024 PNG recommended)
2. Use Tauri CLI to generate all required sizes:
   ```bash
   npm run tauri icon /path/to/your/icon.png
   ```

Or manually create using image editing tools.

**Note:** The placeholder icons need to be replaced before building the release version.