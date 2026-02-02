import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class JustClockPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        // Create a preferences page
        const page = new Adw.PreferencesPage({
            title: 'General',
            icon_name: 'dialog-information-symbolic',
        });
        window.add(page);

        // Create a preferences group
        const group = new Adw.PreferencesGroup({
            title: 'Overlay Settings',
            description: 'Configure the clock overlay appearance and position',
        });
        page.add(group);

        // Opacity setting
        const opacityRow = new Adw.ActionRow({
            title: 'Opacity',
            subtitle: 'Transparency level of the overlay (0-100)',
        });

        const opacityScale = new Gtk.Scale({
            orientation: Gtk.Orientation.HORIZONTAL,
            adjustment: new Gtk.Adjustment({
                lower: 0,
                upper: 100,
                step_increment: 5,
                page_increment: 10,
            }),
            digits: 0,
            value_pos: Gtk.PositionType.RIGHT,
            hexpand: true,
            valign: Gtk.Align.CENTER,
        });

        settings.bind(
            'opacity',
            opacityScale.adjustment,
            'value',
            0
        );

        opacityRow.add_suffix(opacityScale);
        opacityRow.activatable_widget = opacityScale;
        group.add(opacityRow);

        // Reset position button
        const resetRow = new Adw.ActionRow({
            title: 'Reset Position',
            subtitle: 'Move overlay back to default position (top center)',
        });

        const resetButton = new Gtk.Button({
            label: 'Reset',
            valign: Gtk.Align.CENTER,
        });

        resetButton.connect('clicked', () => {
            settings.set_int('position-x', -1);
            settings.set_int('position-y', -1);
        });

        resetRow.add_suffix(resetButton);
        resetRow.activatable_widget = resetButton;
        group.add(resetRow);

        // Info row
        const infoRow = new Adw.ActionRow({
            title: 'Drag and Drop',
            subtitle: 'Click and drag the overlay on your desktop to reposition it',
        });
        group.add(infoRow);
    }
}
