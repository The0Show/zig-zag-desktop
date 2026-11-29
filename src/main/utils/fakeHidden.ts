import { BrowserWindow } from "electron/main";
import { mainWindow } from "main/mainWindow";

// a terrible, no good workaround to get the DOM to update when the window is closed
export function fakeHidden(activate: boolean, window: BrowserWindow = mainWindow) {
    if (window.isVisible()) return;

    window.minimize();
    if (activate) window.show();
    else window.hide();
}
