import { UpdateDownloadedEvent, UpdateInfo } from "electron-updater";
import { Settings } from "./settings";
import { ZigZagNavigateMode } from "./types";

export interface IpcEventsInput {
    "app:done": [];
    "app:ready_state": [ready: boolean];
    "app:relaunch": [];
    "app:get_renderer_script": [];
    "app:get_version": [];
    "tray:set_logged_in": [loggedIn: boolean];
    "tray:set_gemmed": [gemmed: boolean];
    "player:explore_random": [];
    "player:navigate": [];
    "player:update_nav_modes": [modes: ZigZagNavigateMode[]];
    "player:set_gemmed": [gemmed: boolean];
    "player:set_nav_mode": [mode: ZigZagNavigateMode];
    "settings:get": [];
    "settings:set": [settings: Settings, path?: string];
    "updater:apply": [];
    "updater:check_for_updates": [];
    "updater:downloaded": [info: UpdateDownloadedEvent];
    "updater:enabled": [];
    "updater:status": [];
    "updater:progress": [progress: number];
}

export interface IpcEventsOutput {
    "app:done": void;
    "app:ready_state": void;
    "app:relaunch": void;
    "app:get_renderer_script": string;
    "app:get_version": string;
    "tray:set_logged_in": void;
    "tray:set_gemmed": void;
    "player:explore_random": void;
    "player:navigate": void;
    "player:update_nav_modes": void;
    "player:set_gemmed": void;
    "player:set_nav_mode": void;
    "settings:get": Settings;
    "settings:set": void;
    "updater:apply": void;
    "updater:check_for_updates": { isUpdateAvailable: boolean, info?: UpdateInfo };
    "updater:downloaded": void;
    "updater:enabled": boolean;
    "updater:status": { info?: UpdateInfo | null, updateDownloading: boolean, pendingRestart: boolean };
    "updater:progress": void;
}

export type IpcEvents = keyof IpcEventsInput | keyof IpcEventsOutput;
