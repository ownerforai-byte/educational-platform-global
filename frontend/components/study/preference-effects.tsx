"use client";

import { useEffect } from "react";
import { useStudyGoals } from "./use-study-goals";

/**
 * Applies the device-local display preferences from /settings to the document:
 * text size (root font size), reduced motion and the document language.
 * Language only sets the lang attribute because the UI strings are not
 * translated yet. Mounted inside the (app) layout so every screen respects it.
 */
export function PreferenceEffects() {
  const { goals } = useStudyGoals();
  const prefs = goals.preferences;

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = prefs.largeText ? "112.5%" : "";
    root.classList.toggle("reduce-motion", prefs.reduceMotion);
    root.lang = prefs.language === "ne" ? "ne" : "en";
  }, [prefs.largeText, prefs.reduceMotion, prefs.language]);

  return null;
}
