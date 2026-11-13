"use strict";
/**
 * Campus Travail — navigation commune des espaces étudiant, entreprise et université.
 * Source : vercel-site-src/spaces-navigation.ts → vercel-site/spaces-navigation.js.
 * Les pages restent en HTML natif ; ce module gère uniquement l’état et l’accessibilité des menus.
 */
const NAV_SELECTOR = "[data-campus-navigation]";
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
function syncNavigation(nav) {
    const pageName = currentPageName();
    const controls = nav.querySelectorAll("a[href], button[data-view], button.step-btn");
    controls.forEach((control) => {
        if (control instanceof HTMLButtonElement && control.dataset.view) {
            const active = control.classList.contains("active");
            setAttributeIfChanged(control, "aria-controls", `view-${control.dataset.view}`);
            setAttributeIfChanged(control, "aria-current", active ? "page" : null);
            return;
        }
        if (control instanceof HTMLButtonElement && control.classList.contains("step-btn")) {
            const active = control.classList.contains("active");
            setAttributeIfChanged(control, "aria-controls", "content");
            setAttributeIfChanged(control, "aria-current", active ? "step" : null);
            return;
        }
        if (control instanceof HTMLAnchorElement) {
            let isCurrent = false;
            try {
                const destination = new URL(control.href, document.baseURI);
                const destinationSegments = destination.pathname.split("/").filter(Boolean);
                const destinationName = destinationSegments[destinationSegments.length - 1] ?? "index.html";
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
function initCampusNavigation() {
    const navigations = document.querySelectorAll(NAV_SELECTOR);
    navigations.forEach((nav) => {
        syncNavigation(nav);
        const observer = new MutationObserver(() => syncNavigation(nav));
        observer.observe(nav, {
            attributes: true,
            attributeFilter: ["class"],
            childList: true,
            subtree: true,
        });
    });
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCampusNavigation, { once: true });
}
else {
    initCampusNavigation();
}
