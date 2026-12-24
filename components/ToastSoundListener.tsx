"use client";

import { useEffect } from "react";
import { playErrorSound, playSuccessSound } from "@/lib/sound";

// Automatically plays soft sounds whenever a Sonner toast appears
export default function ToastSoundListener() {
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;

          const toastEl =
            node.matches?.("[data-sonner-toast]")
              ? node
              : node.querySelector?.("[data-sonner-toast]");

          if (!toastEl) return;

          const type = toastEl.getAttribute("data-type");
          if (type === "success") {
            playSuccessSound();
          } else if (type === "error" || type === "warning") {
            playErrorSound();
          }
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
