"use strict";
/**
 * Campus Travail — navigation partagée, accessible et compilée en JavaScript natif.
 * Source : vercel-site-src/spaces-navigation.ts → vercel-site/spaces-navigation.js.
 * Le site reste en HTML/CSS/JS statique : ce module adapte la navigation du prototype
 * sans importer de données ni composants financiers étrangers à Campus Travail.
 */
const NAV_SELECTOR = "[data-campus-navigation]";
const VIEW_SELECTOR = ".view";
const MOBILE_NAV_QUERY = "(max-width: 760px)";
function setAttributeIfChanged(element, name, value) {
    if (value === null) {
        if (element.hasAttribute(name))
            element.removeAttribute(name);
        return;
    }
    if (element.getAttribute(name) !== value)
        element.setAttribute(name, value);
}
function currentPageName() {
    const segments = window.location.pathname.split("/").filter(Boolean);
    return segments[segments.length - 1] ?? "index.html";
}
function viewButtons(nav) {
    return Array.from(nav.querySelectorAll("button[data-view]"));
}
function syncViewTabs(nav) {
    const buttons = viewButtons(nav);
    if (buttons.length === 0)
        return;
    nav.dataset.campusNavKind = "views";
    nav.setAttribute("role", "tablist");
    setAttributeIfChanged(nav, "aria-orientation", window.matchMedia(MOBILE_NAV_QUERY).matches ? "horizontal" : "vertical");
    buttons.forEach((button, index) => {
        const active = button.classList.contains("active");
        const viewId = `view-${button.dataset.view ?? ""}`;
        if (!button.id)
            button.id = `${currentPageName()}-tab-${index + 1}`;
        setAttributeIfChanged(button, "role", "tab");
        setAttributeIfChanged(button, "aria-controls", viewId);
        setAttributeIfChanged(button, "aria-selected", String(active));
        setAttributeIfChanged(button, "tabindex", active ? "0" : "-1");
        const panel = document.getElementById(viewId);
        if (!panel)
            return;
        setAttributeIfChanged(panel, "role", "tabpanel");
        setAttributeIfChanged(panel, "aria-labelledby", button.id);
        setAttributeIfChanged(panel, "tabindex", "0");
        setAttributeIfChanged(panel, "hidden", active ? null : "");
    });
}
function syncNavigation(nav) {
    const pageName = currentPageName();
    nav.dataset.campusReady = "true";
    syncViewTabs(nav);
    const controls = nav.querySelectorAll("a[href], button[data-view], button.step-btn");
    controls.forEach((control) => {
        if (control instanceof HTMLButtonElement && control.dataset.view) {
            return;
        }
        if (control instanceof HTMLButtonElement && control.classList.contains("step-btn")) {
            const active = control.classList.contains("active");
            const steps = Array.from(nav.querySelectorAll("button.step-btn"));
            setAttributeIfChanged(control, "aria-controls", "content");
            setAttributeIfChanged(control, "aria-current", active ? "step" : null);
            setAttributeIfChanged(control, "aria-posinset", String(steps.indexOf(control) + 1));
            setAttributeIfChanged(control, "aria-setsize", String(steps.length));
            return;
        }
        if (control instanceof HTMLAnchorElement) {
            let isCurrent = false;
            try {
                const destination = new URL(control.href, document.baseURI);
                const segments = destination.pathname.split("/").filter(Boolean);
                const destinationName = segments[segments.length - 1] ?? "index.html";
                isCurrent = destinationName === pageName;
            }
            catch {
                isCurrent = false;
            }
            setAttributeIfChanged(control, "aria-current", isCurrent ? "page" : null);
            if (nav.classList.contains("role-switch") || nav.classList.contains("space-switch")) {
                control.classList.toggle("active", isCurrent);
            }
        }
    });
}
function handleViewTabKeydown(nav, event) {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.matches("button[data-view]"))
        return;
    const tabs = viewButtons(nav);
    const currentIndex = tabs.indexOf(target);
    if (currentIndex < 0)
        return;
    const horizontal = window.matchMedia(MOBILE_NAV_QUERY).matches;
    let nextIndex = currentIndex;
    if ((horizontal && event.key === "ArrowRight") || (!horizontal && event.key === "ArrowDown")) {
        nextIndex = (currentIndex + 1) % tabs.length;
    }
    else if ((horizontal && event.key === "ArrowLeft") || (!horizontal && event.key === "ArrowUp")) {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    }
    else if (event.key === "Home") {
        nextIndex = 0;
    }
    else if (event.key === "End") {
        nextIndex = tabs.length - 1;
    }
    else {
        return;
    }
    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
}
function initCampusNavigation() {
    document.documentElement.classList.add("campus-navigation-ready");
    const navigations = document.querySelectorAll(NAV_SELECTOR);
    navigations.forEach((nav) => {
        syncNavigation(nav);
        nav.addEventListener("keydown", (event) => handleViewTabKeydown(nav, event));
        const navObserver = new MutationObserver(() => syncNavigation(nav));
        navObserver.observe(nav, {
            attributes: true,
            attributeFilter: ["class"],
            childList: true,
            subtree: true,
        });
        const viewObserver = new MutationObserver(() => syncNavigation(nav));
        document.querySelectorAll(VIEW_SELECTOR).forEach((panel) => {
            viewObserver.observe(panel, { attributes: true, attributeFilter: ["class"] });
        });
        window.addEventListener("resize", () => syncViewTabs(nav), { passive: true });
    });
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCampusNavigation, { once: true });
}
else {
    initCampusNavigation();
}
