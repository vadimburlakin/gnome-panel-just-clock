#!/bin/bash

# Installation script for Just Clock GNOME extension

EXTENSION_UUID="just-clock@gnome-panel"
EXTENSION_DIR="$HOME/.local/share/gnome-shell/extensions/$EXTENSION_UUID"

echo "Installing Just Clock extension..."

# Create extension directory
mkdir -p "$EXTENSION_DIR"

# Copy all files
cp extension.js "$EXTENSION_DIR/"
cp prefs.js "$EXTENSION_DIR/"
cp metadata.json "$EXTENSION_DIR/"
cp stylesheet.css "$EXTENSION_DIR/"
cp -r schemas "$EXTENSION_DIR/"

echo "Extension files copied to $EXTENSION_DIR"

# Enable the extension
gnome-extensions enable "$EXTENSION_UUID"

echo "Extension enabled!"
echo ""
echo "Please restart GNOME Shell:"
echo "  - On X11: Press Alt+F2, type 'r', and press Enter"
echo "  - On Wayland: Log out and log back in"
echo ""
echo "To configure the extension, run:"
echo "  gnome-extensions prefs $EXTENSION_UUID"
