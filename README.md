# Just Clock - GNOME Shell Extension

GNOME is great. But why copy the questionable design choices from macOS? The top panel takes up precious screen space and sits there doing nothing most of the time. Why not hide it when you're not using it? Show it only when you actually need it. All I really need is my clock, battery level, and keyboard layout. Just be minimal...

This is a GNOME Shell extension that hides the top panel and displays a compact, draggable overlay with only the essentials. Reclaim your screen space — apps can now maximize to full height while you keep time, date, keyboard layout, and battery info visible in a tiny, unobtrusive widget.

Also recommend to install Dash to Dock along with this extension.

## Features

- **Hides the top panel** - Reclaim screen space for your applications
- **Compact overlay display** showing:
  - Date (short format: "Feb 2")
  - Time (24-hour format: "19:00")
  - Current keyboard layout (e.g., "EN", "RU")
  - Battery percentage with low battery warning
- **Pressure-based panel reveal** - Push mouse to top edge and hold to temporarily show the panel
- **Smart panel hiding** - Panel stays visible while interacting with menus
- **Draggable overlay** - Position anywhere on desktop, saved automatically
- **Configurable opacity/transparency**
- **Fullscreen awareness** - Overlay hides during fullscreen applications (videos, games)
- **Panel overlays windows** - When revealed, panel doesn't resize maximized windows

## Display Format

```
Feb 2   19:00  EN  99%
```

- Battery percentage turns **bold red** when ≤20%

## Installation

### Using symlink (for development)

```bash
ln -sf /path/to/gnome-panel-just-clock ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel
```

### Manual installation

```bash
mkdir -p ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel
cp -r * ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel/
```

### After installation

1. Restart GNOME Shell:
   - On X11: Press `Alt+F2`, type `r`, and press Enter
   - On Wayland: Log out and log back in

2. Enable the extension:
   ```bash
   gnome-extensions enable just-clock@gnome-panel
   ```

## Usage

### Revealing the Panel

Push your mouse cursor to the top edge of the screen and **hold for ~250ms**. The panel will slide down, and the clock overlay will hide. Move your mouse away from the panel to hide it again.

### Moving the Overlay

Click and drag the overlay to move it anywhere on your screen. The position is saved automatically.

### Configuring Settings

```bash
gnome-extensions prefs just-clock@gnome-panel
```

Available settings:
- **Opacity**: Adjust transparency level (0-100%)
- **Reset Position**: Move overlay back to default top-center position

## Uninstallation

```bash
gnome-extensions disable just-clock@gnome-panel
rm -rf ~/.local/share/gnome-shell/extensions/just-clock@gnome-panel
```

## Compatibility

GNOME Shell 45, 46, 47, 48, and 49.

## Files

- `extension.js` - Main extension logic (panel hiding, overlay, hot edge)
- `prefs.js` - Preferences UI
- `stylesheet.css` - Overlay styling
- `metadata.json` - Extension metadata
- `schemas/` - GSettings schema for preferences
