import { Settings } from "shared/settings";
import { invoke, sendSync } from "./ipc";
import { handleRenderer } from "./utils/ipcUtils";
import { UpdateDownloadedEvent } from "electron-updater";
import { ZigZagNavigateMode } from "shared/types";

type DownloadProgressCallback = (p: number) => void;
type DownloadCompletedCallback = (i: UpdateDownloadedEvent) => void;
let onDownloadProgress: DownloadProgressCallback = () => { };
let onDownloadCompleted: DownloadCompletedCallback = () => { };

type SetTrackGemmedCallback = (g: boolean) => void;
let onTrackGemmedCallback: SetTrackGemmedCallback = () => { };

let exploreRandomCallback: Function = () => { };
let navigateCallback: Function = () => { };

type SetNavigationModeCallback = (m: ZigZagNavigateMode) => void;
let onSetNavigationMode: SetNavigationModeCallback = () => { };

handleRenderer("updater:progress", (e, p) => onDownloadProgress(p));
handleRenderer("updater:downloaded", (e, i) => onDownloadCompleted(i));

handleRenderer("player:set_gemmed", (e, g) => onTrackGemmedCallback(g));
handleRenderer("player:explore_random", () => exploreRandomCallback());
handleRenderer("player:navigate", () => navigateCallback());

handleRenderer("player:set_nav_mode", (e, m) => onSetNavigationMode(m));

export const ZigZagDesktop = {
    app: {
        done: () => invoke("app:done"),
        setReady: (ready: boolean) => invoke("app:ready_state", ready),
        relaunch: () => invoke("app:relaunch"),
        getVersion: () => sendSync("app:get_version")
    },
    tray: {
        setLoggedIn: (loggedIn: boolean) => invoke("tray:set_logged_in", loggedIn),
        setTrackGemmed: (gemmed: boolean) => invoke("tray:set_gemmed", gemmed),
    },
    player: {
        setTrackGemmedCallback: (cb: SetTrackGemmedCallback) => {
            onTrackGemmedCallback = cb;
        },
        setExploreRandomCallback: (cb: Function) => {
            exploreRandomCallback = cb;
        },
        setNavigateCallback: (cb: Function) => {
            navigateCallback = cb;
        },
        setNavigationModeCallback: (cb: SetNavigationModeCallback) => {
            onSetNavigationMode = cb;
        },
        updateNavigationModes: (modes: ZigZagNavigateMode[]) => invoke("player:update_nav_modes", modes)
    },
    updater: {
        applyUpdates: () => sendSync("updater:apply"),
        checkForUpdates: () => invoke("updater:check_for_updates"),
        getEnabled: () => invoke("updater:enabled"),
        getStatus: () => invoke("updater:status"),
        onDownloadProgress: (cb: DownloadProgressCallback) => {
            onDownloadProgress = cb;
        },
        onDownloadCompleted: (cb: DownloadCompletedCallback) => {
            onDownloadCompleted = cb;
        }
    },
    settings: {
        get: () => sendSync("settings:get"),
        set: (settings: Settings, path?: string) => invoke("settings:set", settings, path)
    }
}
