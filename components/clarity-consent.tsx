"use client";

import { useEffect, useRef } from "react";
import styles from "./clarity-consent.module.css";

const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() ?? "";
const enabled = /^[a-z0-9]+$/i.test(projectId);
const storageKey = "lumos.analytics.v1";
const dialogId = "analytics-preferences";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
declare global {
  interface Window { clarity?: Clarity }
}

function applyChoice(allow: boolean) {
  if (!window.clarity && !allow) return;
  if (!window.clarity) {
    // Queue consent before the asynchronous Microsoft tag starts collecting.
    const queue: Clarity = (...args) => { (queue.q ??= []).push(args); };
    window.clarity = queue;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/" + projectId;
    script.onerror = () => {
      if (window.clarity === queue) delete window.clarity;
      script.remove();
    };
    document.head.appendChild(script);
  }
  window.clarity("consentv2", {
    analytics_Storage: allow ? "granted" : "denied",
    ad_Storage: "denied",
  });
  window.clarity(allow ? "resume" : "pause");
}

export function AnalyticsSettings() {
  if (!enabled) return null;
  return <> · <button type="button" className={styles.settings} aria-controls={dialogId}
    onClick={() => {
      const dialog = document.querySelector<HTMLDialogElement>("#" + dialogId);
      dialog?.show();
      dialog?.querySelector("button")?.focus();
    }}>Analytics settings</button></>;
}

export function ClarityConsent({ privacyHref }: { privacyHref: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!enabled) return;
    let saved;
    try { saved = localStorage.getItem(storageKey); } catch { /* Storage may be blocked. */ }
    if (saved === "allow") applyChoice(true);
    else if (saved !== "decline") dialog.current?.show();

    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) {
        applyChoice(event.newValue === "allow");
        dialog.current?.close();
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  if (!enabled) return null;
  function choose(allow: boolean) {
    try { localStorage.setItem(storageKey, allow ? "allow" : "decline"); } catch { /* This visit only. */ }
    dialog.current?.close();
    applyChoice(allow);
  }

  return (
    <dialog id={dialogId} ref={dialog} className={styles.panel} aria-labelledby="analytics-heading">
      <h2 id="analytics-heading">Website analytics</h2>
      <p>May we use Microsoft Clarity cookies, heatmaps and session recordings to understand how visitors use our site? You can change your choice in the footer. <a href={privacyHref}>Privacy Policy</a></p>
      <div>
        <button type="button" onClick={() => choose(false)}>Decline</button>
        <button type="button" onClick={() => choose(true)}>Allow analytics</button>
      </div>
    </dialog>
  );
}
