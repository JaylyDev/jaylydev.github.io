import { useEffect } from "react";

/** Hides the AdSense vignette ad shortly after it shows, once per page. Shared by every Tunnel Tolls page. */
export function useVignetteHiding(): void {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    let hasHiddenVignette = false;
    let hideTimer: number | null = null;
    const watched = new WeakSet<Element>();
    const elementObservers: MutationObserver[] = [];

    const isVignetteAd = (ad: Element | null): ad is HTMLElement =>
      ad instanceof HTMLElement &&
      ad.parentElement === root &&
      ad.matches('ins.adsbygoogle.adsbygoogle-noablate[data-vignette-loaded="true"]') &&
      !ad.matches("[data-anchor-status], [data-anchor-shown]");

    const isVisible = (ad: HTMLElement): boolean => {
      const style = getComputedStyle(ad);
      return style.display !== "none" && style.visibility !== "hidden";
    };

    const evaluate = (ad: Element | null) => {
      if (hasHiddenVignette || hideTimer !== null) return;
      if (!isVignetteAd(ad) || !isVisible(ad)) return;
      const delayMs = 1000 + Math.floor(Math.random() * 4001);
      hideTimer = window.setTimeout(() => {
        hideTimer = null;
        if (ad.isConnected) {
          ad.style.setProperty("display", "none", "important");
          hasHiddenVignette = true;
        }
      }, delayMs);
    };

    const watch = (node: Node) => {
      if (!(node instanceof HTMLElement) || node.tagName !== "INS" || watched.has(node)) return;
      watched.add(node);
      const elementObserver = new MutationObserver(() => evaluate(node));
      elementObserver.observe(node, { attributes: true, attributeFilter: ["style", "data-vignette-loaded", "class"] });
      elementObservers.push(elementObserver);
      evaluate(node);
    };

    const rootObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) mutation.addedNodes.forEach(watch);
    });
    rootObserver.observe(root, { childList: true });
    Array.from(root.children).forEach(watch);

    return () => {
      rootObserver.disconnect();
      elementObservers.forEach((observer) => observer.disconnect());
      if (hideTimer !== null) clearTimeout(hideTimer);
    };
  }, []);
}
