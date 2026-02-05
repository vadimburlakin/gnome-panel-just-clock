import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import St from 'gi://St';
import UPower from 'gi://UPowerGlib';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Keyboard from 'resource:///org/gnome/shell/ui/status/keyboard.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const ClockOverlay = GObject.registerClass(
class ClockOverlay extends St.BoxLayout {
    _init(settings) {
        super._init({
            style_class: 'clock-overlay',
            vertical: false,
            reactive: true,
            track_hover: true,
        });

        this._settings = settings;
        this._dragging = false;
        this._dragStartX = 0;
        this._dragStartY = 0;

        // Create date label (short format)
        this._dateLabel = new St.Label({
            style_class: 'clock-overlay-date',
            text: '',
        });

        // Create spacer
        this._spacer = new St.Label({
            style_class: 'clock-overlay-spacer',
            text: '   ',
        });

        // Create time label (without seconds)
        this._timeLabel = new St.Label({
            style_class: 'clock-overlay-time',
            text: '',
        });

        // Create keyboard layout label
        this._keyboardLabel = new St.Label({
            style_class: 'clock-overlay-keyboard',
            text: '',
        });

        // Create battery percentage label
        this._batteryLabel = new St.Label({
            style_class: 'clock-overlay-battery',
            text: '',
        });

        this.add_child(this._dateLabel);
        this.add_child(this._spacer);
        this.add_child(this._timeLabel);
        this.add_child(this._keyboardLabel);
        this.add_child(this._batteryLabel);

        // Update clock immediately and then every second
        this._updateClock();
        this._clockTimeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            this._updateClock();
            return GLib.SOURCE_CONTINUE;
        });

        // Setup battery monitoring
        this._setupBattery();

        // Setup keyboard layout monitoring
        this._setupKeyboard();

        // Setup dragging
        this._setupDragging();

        // Apply settings
        this._applySettings();
        this._settingsChangedId = this._settings.connect('changed', () => {
            this._applySettings();
        });
    }

    _updateClock() {
        const now = GLib.DateTime.new_now_local();
        this._timeLabel.text = now.format('%H:%M');
        this._dateLabel.text = now.format('%b %-d');
    }

    _setupBattery() {
        this._upower = UPower.Client.new();
        this._updateBattery();

        // Update battery every 30 seconds
        this._batteryTimeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 30, () => {
            this._updateBattery();
            return GLib.SOURCE_CONTINUE;
        });
    }

    _updateBattery() {
        try {
            const device = this._upower.get_display_device();
            const percentage = Math.round(device.percentage);
            const state = device.state;

            // Check if battery is low (20% or less) while discharging
            const isLowBattery = percentage <= 20 && state === UPower.DeviceState.DISCHARGING;

            this._batteryLabel.text = `  ${percentage}%`;

            // Change color to bold red if battery is low
            if (isLowBattery) {
                this._batteryLabel.add_style_class_name('battery-low');
            } else {
                this._batteryLabel.remove_style_class_name('battery-low');
            }
        } catch (e) {
            this._batteryLabel.text = '  N/A';
            console.error('Error reading battery:', e);
        }
    }

    _setupKeyboard() {
        this._inputSourceManager = Keyboard.getInputSourceManager();
        this._updateKeyboard();

        // Update when keyboard layout changes
        this._keyboardChangedId = this._inputSourceManager.connect('current-source-changed', () => {
            this._updateKeyboard();
        });
    }

    _updateKeyboard() {
        try {
            const currentSource = this._inputSourceManager.currentSource;
            if (currentSource) {
                // Get short name (e.g., "en", "ru", "de")
                const shortName = currentSource.shortName || currentSource.id || '??';
                this._keyboardLabel.text = `  ${shortName.toUpperCase()}`;
            } else {
                this._keyboardLabel.text = '  ??';
            }
        } catch (e) {
            this._keyboardLabel.text = '  ??';
            console.error('Error reading keyboard layout:', e);
        }
    }

    _setupDragging() {
        this.connect('button-press-event', (actor, event) => {
            if (event.get_button() === 1) {
                this._dragging = true;
                const [x, y] = event.get_coords();
                const [actorX, actorY] = this.get_position();
                this._dragStartX = x - actorX;
                this._dragStartY = y - actorY;
                this.get_parent().set_child_above_sibling(this, null);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        });

        this.connect('button-release-event', (actor, event) => {
            if (event.get_button() === 1 && this._dragging) {
                this._dragging = false;
                const [x, y] = this.get_position();
                this._settings.set_int('position-x', x);
                this._settings.set_int('position-y', y);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        });

        this.connect('motion-event', (actor, event) => {
            if (this._dragging) {
                const [x, y] = event.get_coords();
                const newX = x - this._dragStartX;
                const newY = y - this._dragStartY;
                this.set_position(newX, newY);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        });
    }

    _applySettings() {
        const opacity = this._settings.get_int('opacity');
        this.opacity = Math.round(opacity * 255 / 100);

        const x = this._settings.get_int('position-x');
        const y = this._settings.get_int('position-y');

        if (x === -1 || y === -1) {
            // Default position: top center
            const monitor = Main.layoutManager.primaryMonitor;
            const centerX = monitor.x + (monitor.width - this.width) / 2;
            this.set_position(centerX, 10);
        } else {
            this.set_position(x, y);
        }
    }

    destroy() {
        if (this._clockTimeout) {
            GLib.source_remove(this._clockTimeout);
            this._clockTimeout = null;
        }

        if (this._batteryTimeout) {
            GLib.source_remove(this._batteryTimeout);
            this._batteryTimeout = null;
        }

        if (this._keyboardChangedId && this._inputSourceManager) {
            this._inputSourceManager.disconnect(this._keyboardChangedId);
            this._keyboardChangedId = null;
        }

        if (this._settingsChangedId) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }

        super.destroy();
    }
});

export default class JustClockExtension extends Extension {
    enable() {
        // Disable panel struts so it doesn't affect window sizes
        Main.layoutManager._untrackActor(Main.layoutManager.panelBox);
        Main.layoutManager._trackActor(Main.layoutManager.panelBox, {
            affectsStruts: false,
            trackFullscreen: false
        });

        // Hide the main panel
        Main.panel.hide();

        // Create settings object manually
        const schemaDir = this.dir.get_child('schemas').get_path();
        const schemaSource = Gio.SettingsSchemaSource.new_from_directory(
            schemaDir,
            Gio.SettingsSchemaSource.get_default(),
            false
        );
        const schema = schemaSource.lookup('org.gnome.shell.extensions.just-clock', false);
        const settings = new Gio.Settings({settings_schema: schema});

        // Create and add the clock overlay
        this._clockOverlay = new ClockOverlay(settings);
        Main.layoutManager.addChrome(this._clockOverlay, {
            affectsInputRegion: true,
            trackFullscreen: true,
        });

        // Create hot edge for panel reveal
        this._createHotEdge();
    }

    _createHotEdge() {
        const monitor = Main.layoutManager.primaryMonitor;

        // Create an invisible actor at the top of the screen for pressure detection
        this._hotEdge = new St.Widget({
            reactive: true,
            track_hover: true,
            x: monitor.x,
            y: monitor.y,
            width: monitor.width,
            height: 1,
        });

        Main.layoutManager.addChrome(this._hotEdge, {
            affectsInputRegion: true,
            trackFullscreen: false,
        });

        this._pressureTimeout = null;
        this._panelRevealed = false;

        // Track when mouse enters the hot edge - start pressure timer
        this._hotEdgeEnterSignal = this._hotEdge.connect('enter-event', () => {
            // Start pressure detection timer - need to hold for 250ms
            if (!this._pressureTimeout && !this._panelRevealed) {
                this._pressureTimeout = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 250, () => {
                    this._showPanel();
                    this._pressureTimeout = null;
                    return GLib.SOURCE_REMOVE;
                });
            }
        });

        // Track when mouse leaves the hot edge - cancel pressure timer
        this._hotEdgeLeaveSignal = this._hotEdge.connect('leave-event', () => {
            // Cancel pressure timer if mouse leaves before threshold
            if (this._pressureTimeout) {
                GLib.source_remove(this._pressureTimeout);
                this._pressureTimeout = null;
            }
        });

        this._lastClickTime = 0;

        // Track clicks on the panel to know user is interacting
        this._panelButtonPressSignal = Main.panel.connect('button-press-event', () => {
            this._lastClickTime = GLib.get_monotonic_time();
        });

        // Connect to panel's enter event to cancel any pending hide
        this._panelEnterSignal = Main.panel.connect('enter-event', () => {
            if (this._hideTimeout) {
                GLib.source_remove(this._hideTimeout);
                this._hideTimeout = null;
            }
        });

        // Connect to panel's leave event to hide it again
        this._panelLeaveSignal = Main.panel.connect('leave-event', () => {
            this._hidePanel();
        });
    }

    _showPanel() {
        if (this._hideTimeout) {
            GLib.source_remove(this._hideTimeout);
            this._hideTimeout = null;
        }
        Main.panel.show();
        this._panelRevealed = true;

        // Hide the clock overlay when panel is visible
        if (this._clockOverlay) {
            this._clockOverlay.hide();
        }
    }

    _hidePanel() {
        // Add a small delay before hiding to prevent flickering
        if (this._hideTimeout) {
            GLib.source_remove(this._hideTimeout);
        }

        // Check if there was a recent click (within last 500ms)
        const timeSinceClick = (GLib.get_monotonic_time() - this._lastClickTime) / 1000;
        const hasRecentClick = timeSinceClick < 500;

        // Use longer delay if there was a recent click
        const delay = hasRecentClick ? 1000 : 300;

        this._hideTimeout = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delay, () => {
            // Check if any panel menus are open before hiding
            if (this._isPanelMenuOpen()) {
                // Keep checking every 500ms if menus are still open
                return GLib.SOURCE_CONTINUE;
            }

            // Also check if mouse is currently over the panel
            const [x, y] = global.get_pointer();
            const panelRect = Main.panel.get_allocation_box();
            if (x >= panelRect.x1 && x <= panelRect.x2 && y >= panelRect.y1 && y <= panelRect.y2) {
                // Mouse is still over panel, keep checking
                return GLib.SOURCE_CONTINUE;
            }

            Main.panel.hide();
            this._panelRevealed = false;
            this._hideTimeout = null;

            // Show the clock overlay when panel is hidden
            if (this._clockOverlay) {
                this._clockOverlay.show();
            }

            return GLib.SOURCE_REMOVE;
        });
    }

    _isPanelMenuOpen() {
        // Check if panel menu manager has any active menus
        if (Main.panel.menuManager && Main.panel.menuManager.activeMenu) {
            return true;
        }

        // Check if any menus in the panel boxes are open
        const panelBoxes = [
            Main.panel._leftBox,
            Main.panel._centerBox,
            Main.panel._rightBox
        ];

        for (let box of panelBoxes) {
            let children = box.get_children();
            for (let child of children) {
                // Check if this child has a menu property and if it's open
                if (child.menu && child.menu.isOpen) {
                    return true;
                }

                // Check for quick settings panel
                if (child.quickSettings) {
                    if (child.quickSettings.menu && child.quickSettings.menu.isOpen) {
                        return true;
                    }
                    // Also check _menus array if it exists
                    if (child.quickSettings._menus) {
                        for (let menu of child.quickSettings._menus) {
                            if (menu && menu.isOpen) {
                                return true;
                            }
                        }
                    }
                }

                // Also check for nested indicators
                if (child._indicators) {
                    let indicators = child._indicators.get_children();
                    for (let indicator of indicators) {
                        if (indicator.menu && indicator.menu.isOpen) {
                            return true;
                        }
                    }
                }
            }
        }

        return false;
    }

    disable() {
        // Restore original panel strut behavior
        Main.layoutManager._untrackActor(Main.layoutManager.panelBox);
        Main.layoutManager._trackActor(Main.layoutManager.panelBox, {
            affectsStruts: true,
            trackFullscreen: false
        });

        // Show the main panel again
        Main.panel.show();

        // Clean up timeouts
        if (this._hideTimeout) {
            GLib.source_remove(this._hideTimeout);
            this._hideTimeout = null;
        }

        if (this._pressureTimeout) {
            GLib.source_remove(this._pressureTimeout);
            this._pressureTimeout = null;
        }

        // Clean up hot edge signals and actor
        if (this._hotEdgeEnterSignal && this._hotEdge) {
            this._hotEdge.disconnect(this._hotEdgeEnterSignal);
            this._hotEdgeEnterSignal = null;
        }

        if (this._hotEdgeLeaveSignal && this._hotEdge) {
            this._hotEdge.disconnect(this._hotEdgeLeaveSignal);
            this._hotEdgeLeaveSignal = null;
        }

        if (this._panelButtonPressSignal) {
            Main.panel.disconnect(this._panelButtonPressSignal);
            this._panelButtonPressSignal = null;
        }

        if (this._panelEnterSignal) {
            Main.panel.disconnect(this._panelEnterSignal);
            this._panelEnterSignal = null;
        }

        if (this._panelLeaveSignal) {
            Main.panel.disconnect(this._panelLeaveSignal);
            this._panelLeaveSignal = null;
        }

        if (this._hotEdge) {
            this._hotEdge.destroy();
            this._hotEdge = null;
        }

        // Remove and destroy the clock overlay
        if (this._clockOverlay) {
            this._clockOverlay.destroy();
            this._clockOverlay = null;
        }
    }
}
