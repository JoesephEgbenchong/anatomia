"use client";

import { useEffect } from "react";

export function TouchFeedback() {
  useEffect(() => {
    let pressed: { id: number; control: HTMLElement } | null = null;
    const clear = () => {
      pressed?.control.removeAttribute("data-touch-pressed");
      pressed = null;
    };
    const start = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("button, select, summary, a[href]");
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
      clear();
      control.setAttribute("data-touch-pressed", "");
      pressed = { id: event.pointerId, control };
    };
    const end = (event: PointerEvent) => {
      if (pressed?.id === event.pointerId) clear();
    };

    document.addEventListener("pointerdown", start, { capture: true, passive: true });
    document.addEventListener("pointerup", end, true);
    document.addEventListener("pointercancel", end, true);
    window.addEventListener("blur", clear);
    return () => {
      document.removeEventListener("pointerdown", start, true);
      document.removeEventListener("pointerup", end, true);
      document.removeEventListener("pointercancel", end, true);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, []);

  return null;
}
