import { app, BrowserWindow, Menu, MenuItem, MenuItemConstructorOptions, Tray } from "electron/main";
import { showWindow } from "./utils/showWindow";
import { getRootFSPath } from "./rootfs";
import { Settings } from "./settings";
import { mainWindow } from "./mainWindow";
import { handle, sendToRenderer } from "./utils/ipcUtils";
import { ZigZagNavigateMode } from "shared/types";

import "./utils/fakeHidden"
import { fakeHidden } from "./utils/fakeHidden";

let tray: Tray | undefined;

export function destroyTray() {
    tray?.destroy();
    tray = undefined;
}

let loggedIn: boolean = false;
let gemmed: boolean = false;
let modes: ZigZagNavigateMode[] = [];

function capitalizeFirstLetter(val: string) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

function modeIntoMenu(mode: ZigZagNavigateMode): MenuItemConstructorOptions {
    return {
        type: "radio",
        label: capitalizeFirstLetter(mode.title),
        toolTip: mode.description,
        checked: mode.selected,
        click() {
            fakeHidden(true);
            sendToRenderer("player:set_nav_mode", mode)
        }
    }
}

export function updateTrayMenu() {
    if (!tray) return;

    const menu = new Menu();

    menu.append(new MenuItem({ label: "Show zig~zag", click() { showWindow(mainWindow) } }));
    menu.append(new MenuItem({ type: "separator" }));

    if (loggedIn) {
        if (modes && modes.length > 0) {
            menu.append(new MenuItem({
                label: capitalizeFirstLetter(modes.filter((v) => v.selected)[0].title),
                click(i) {
                    fakeHidden(true);
                    sendToRenderer("player:navigate");
                }
            }));
            menu.append(new MenuItem({
                label: "Navigation modes",
                type: "submenu",
                submenu: modes.map((v) => modeIntoMenu(v))
            }));
            menu.append(new MenuItem({ type: "separator" }));
        }

        menu.append(new MenuItem({
            label: "Gem track",
            type: "checkbox",
            checked: gemmed,
            click(i) {
                fakeHidden(true);
                sendToRenderer("player:set_gemmed", i.checked);
            }
        }));

        menu.append(new MenuItem({
            label: "Explore random",
            click(i) {
                fakeHidden(true);
                sendToRenderer("player:explore_random");
            }
        }));
        menu.append(new MenuItem({ type: "separator" }));
    }

    menu.append(new MenuItem({ label: "Quit", role: "quit", accelerator: "" }));

    tray.setContextMenu(menu);
}

export function initTray(window: BrowserWindow) {
    if (!Settings.store.tray) return;

    tray = new Tray(getRootFSPath("img/logoicon.png"));
    tray.setToolTip("zig~zag desktop");

    updateTrayMenu();

    tray.on("click", () => {
        if (window.isVisible() && !window.isMinimized()) window.hide();
        else showWindow(window);
    });
}

handle("tray:set_gemmed", async (event, p_gemmed) => {
    gemmed = p_gemmed;
    updateTrayMenu();
});

handle("player:update_nav_modes", async (event, p_modes) => {
    modes = p_modes;
    updateTrayMenu();
})

handle("app:ready_state", async (event, ready) => {
    loggedIn = ready;
    updateTrayMenu();
})
