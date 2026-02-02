# Just Clock - GNOME Shell Extension

A GNOME Shell extension that hides the top panel and displays a draggable overlay with time, date, and battery information.

## Features

- Hides the default GNOME top panel
- Shows a small, elegant overlay with:
  - Current time (updates every second)
  - Current date
  - Battery status and percentage
- Configurable opacity/transparency
- Draggable to any position on the desktop
- Default position at top center

## Installation

1. Copy the extension to your local extensions directory:
   ```bash
   mkdir -p ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel
   cp -r * ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel/
   ```

2. Restart GNOME Shell:
   - On X11: Press `Alt+F2`, type `r`, and press Enter
   - On Wayland: Log out and log back in

3. Enable the extension:
   ```bash
   gnome-extensions enable just-clock@gnome-panel
   ```

## Usage

### Moving the Overlay

Simply click and drag the overlay to move it anywhere on your screen. The position will be saved automatically.

### Configuring Settings

Open the extension preferences:
```bash
gnome-extensions prefs just-clock@gnome-panel
```

Or use GNOME Extensions app.

Available settings:
- **Opacity**: Adjust transparency level (0-100%)
- **Reset Position**: Move overlay back to default top-center position

## Uninstallation

```bash
gnome-extensions disable just-clock@gnome-panel
rm -rf ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel
```

## Compatibility

This extension is compatible with GNOME Shell 45, 46, and 47.

## Development

The extension consists of:
- `extension.js` - Main extension logic
- `prefs.js` - Preferences UI
- `stylesheet.css` - Overlay styling
- `metadata.json` - Extension metadata
- `schemas/` - GSettings schema for preferences
