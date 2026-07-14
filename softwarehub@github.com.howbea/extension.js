/* extension.js
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 */
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';

import St from 'gi://St';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Extension, gettext as _} from 'resource:///org/gnome/shell/extensions/extension.js';
import {QuickToggle, SystemIndicator} from 'resource:///org/gnome/shell/ui/quickSettings.js';

const SoftwareToggle = GObject.registerClass(
class SoftwareToggle extends QuickSettings.QuickMenuToggle {

    _init(extensionPath) {
        super._init({
            title: 'Software',
            subtitle: '',
            iconName: 'org.gnome.Software-symbolic',
            toggleMode: true,
        });

        this._settings = new Gio.Settings({
            schema_id: 'org.gnome.software',
        });
        this._extensionPath = extensionPath;

        this.checked =
            this._settings.get_boolean('download-updates');

        this._updateSubtitle();

        this.connect('clicked', () => {
            this._settings.set_boolean(
                'download-updates',
                this.checked
            );

            this._updateSubtitle();
        });

        this._settings.connect(
            'changed::download-updates',
            () => {
                this.checked =
                    this._settings.get_boolean('download-updates');

                this._updateSubtitle();
            }
        );

        this.menu.setHeader(
            'org.gnome.Software-symbolic',
            'Software',
            ''
        );
        
        this._addMenuItem(
            'Explore',
            `${this._extensionPath}/icons/software-explore-symbolic.svg`,
            ['gnome-software']
        );

        this._addMenuItem(
            'Installed',
            `${this._extensionPath}/icons/software-installed-symbolic.svg`,
            ['gnome-software', '--mode=installed']
        );

        this._addMenuItem(
            'Updates',
            `${this._extensionPath}/icons/software-updates-symbolic.svg`,
            ['gnome-software', '--mode=updates']
        );

        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        this.menu.addAction('Preferences', () => {
                    Gio.Subprocess.new(
                        ['gnome-software', '--prefs'],
                        Gio.SubprocessFlags.NONE
                    );
                    Main.panel.statusArea.quickSettings.menu.close();
                });
        }
    
        _updateSubtitle() {
            this.subtitle = this.checked ? 'Auto Updates' : 'Manual Updates';
        }
    
        _addMenuItem(label, icon, command) {
        const item = new PopupMenu.PopupImageMenuItem(label, '');

        if (icon.includes('/')) {
            item.setIcon(new Gio.FileIcon({
                file: Gio.File.new_for_path(icon),
            }));
        } else {
            item.setIcon(icon);
        }

        item.connect('activate', () => {
            Gio.Subprocess.new(command, Gio.SubprocessFlags.NONE);
            Main.panel.statusArea.quickSettings.menu.close();
        });

        this.menu.addMenuItem(item);
        }
});

const SoftwareIndicator = GObject.registerClass(
class SoftwareIndicator extends SystemIndicator {
    constructor(extensionPath) {
        super();

        const toggle = new SoftwareToggle(extensionPath);
        this.quickSettingsItems.push(toggle);
    }
});

export default class QuickSettingsExampleExtension extends Extension {
constructor(metadata) {
        super(metadata);
    }
    enable() {
        this._toggle = new SoftwareIndicator(this.path);
        Main.panel.statusArea.quickSettings.addExternalIndicator(this._toggle);
    }

    disable() {
        this._toggle.destroy();
        this._toggle = null;
    }
}
