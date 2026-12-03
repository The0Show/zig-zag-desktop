import { ZigZagNavigateMode } from "shared/types";
import { debounce } from "shared/utils/debounce";

const NAVIGATE_BUTTON_SELECTOR = `button[data-testid="next-button"]`;
const NAVIGATION_OPTIONS_ARROW_SELECTOR = `span[data-testid="next-button-arrow"]`;
const NAVIGATE_OPTIONS_LIST_SELECTOR = `div[data-testid="next-menu-list"]`;

const GEM_BUTTON_SELECTOR = `button[data-testid="gem-button"]`;
const EXPLORE_RANDOM_BUTTON_SELECTOR = `button[data-testid="explore-button"]`;

const NAVIGATE_BUTTON = document.querySelector(NAVIGATE_BUTTON_SELECTOR) as HTMLButtonElement;
const NAVIGATION_OPTIONS_ARROW = document.querySelector(NAVIGATION_OPTIONS_ARROW_SELECTOR) as HTMLSpanElement;

const GEM_BUTTON = document.querySelector(GEM_BUTTON_SELECTOR) as HTMLButtonElement;
const EXPLORE_RANDOM_BUTTON = document.querySelector(EXPLORE_RANDOM_BUTTON_SELECTOR) as HTMLButtonElement;

ZigZagDesktop.player.setTrackGemmedCallback((g) => {
    if (!GEM_BUTTON) return;

    const isCurrentlyGemmed = GEM_BUTTON.getAttribute("aria-pressed") == "true";
    if (isCurrentlyGemmed == g) console.warn("Gem desync :(");

    GEM_BUTTON.click();
    ZigZagDesktop.app.done();
});

ZigZagDesktop.player.setExploreRandomCallback(() => {
    EXPLORE_RANDOM_BUTTON.click();
    ZigZagDesktop.app.done();
});

ZigZagDesktop.player.setNavigateCallback(() => {
    NAVIGATE_BUTTON.click();
    ZigZagDesktop.app.done();
});

ZigZagDesktop.player.setNavigationModeCallback((m) => {
    NAVIGATION_OPTIONS_ARROW.dispatchEvent(new MouseEvent("mouseover", { view: window, bubbles: true, cancelable: true }));

    requestAnimationFrame(() => {
        const list = document.querySelector(NAVIGATE_OPTIONS_LIST_SELECTOR) as HTMLDivElement;
        const button = list.querySelector(`button[data-action-id="${m.id}"]`) as HTMLButtonElement;

        if (button) button.click();
        NAVIGATION_OPTIONS_ARROW.dispatchEvent(new MouseEvent("mouseout", { view: window, bubbles: true, cancelable: true }));
        ZigZagDesktop.app.done();
    })
})

function updateNavigationModes() {
    const modes: ZigZagNavigateMode[] = [];
    NAVIGATION_OPTIONS_ARROW.dispatchEvent(new MouseEvent("mouseover", { view: window, bubbles: true, cancelable: true }));

    requestAnimationFrame(() => {
        const list = document.querySelector(NAVIGATE_OPTIONS_LIST_SELECTOR) as HTMLDivElement;
        const buttons = list.querySelectorAll("button");

        for (let i = 0; i < buttons.length; i++) {
            const button = buttons[i];

            const titleSpan = button.querySelector(`span[class*="font-display"]`) as HTMLSpanElement;
            const hintSpan = button.querySelector(`span[class*="font-sans"]`) as HTMLSpanElement;
            if (!titleSpan) continue;

            const mode: ZigZagNavigateMode = { id: button.getAttribute("data-action-id") ?? "UNKNOWN", title: titleSpan.innerText, selected: button.disabled };
            if (hintSpan) mode.description = hintSpan.innerText;

            modes.push(mode);
        }

        console.log(modes);
        ZigZagDesktop.player.updateNavigationModes(modes);

        NAVIGATION_OPTIONS_ARROW.dispatchEvent(new MouseEvent("mouseout", { view: window, bubbles: true, cancelable: true }));
        requestAnimationFrame(() => {
            ZigZagDesktop.app.done();
        })
    })
}

const observer = new MutationObserver(mutations => {
    for (let i = 0; i < mutations.length; i++) {
        let mutation = mutations[i];
        let target = mutation.target as HTMLElement;

        switch (target.getAttribute("data-testid")) {
            case "gem-button": {
                ZigZagDesktop.tray.setTrackGemmed(target.getAttribute("aria-pressed") == "true");
                break;
            };

            case "next-button": {
                console.log("NAVIGATE BUTTON UPDATE");
                debounce(updateNavigationModes)();
                break;
            }
        }
    }
});
observer.observe(GEM_BUTTON!, { attributes: true });
observer.observe(NAVIGATE_BUTTON!, { attributes: true })
