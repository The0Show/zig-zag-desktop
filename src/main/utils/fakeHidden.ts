import { BrowserWindow } from "electron/main";
import { mainWindow } from "main/mainWindow";
import { handle } from "./ipcUtils";
import { debounce } from "shared/utils/debounce";

let fakeness = false;
// a terrible, no good workaround to get the DOM to update when the window is closed
export function fakeHidden(activate: boolean, window: BrowserWindow = mainWindow) {
    if (activate && !window.isVisible()) {
        window.minimize();
        window.show();

        fakeness = true;
    }
    else if (fakeness) {
        window.hide();
        fakeness = false;
    }
}

handle("app:done", async () => {
    console.log("app:done");
    debounce(() => fakeHidden(false))();
});
