import { afterEach, expect, it } from "vitest";
import { GOOGLE_TAG_MANAGER_ID, googleTagManagerScript } from "@/lib/google-tag";

afterEach(() => {
  document.getElementById("goldcenter-gtm")?.remove();
  document.getElementById("goldcenter-gtm-loader")?.remove();
});

it("loads the requested GTM container once and preserves the shared data layer", () => {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = [{ event: "existing-event" }];
  const bootstrap = document.createElement("script");
  bootstrap.id = "goldcenter-gtm";
  document.head.appendChild(bootstrap);
  const run = new Function("window", "document", googleTagManagerScript);
  run(window, document);
  run(window, document);
  const loader = document.getElementById("goldcenter-gtm-loader") as HTMLScriptElement;
  expect(GOOGLE_TAG_MANAGER_ID).toBe("GTM-5CFD63CM");
  expect(loader.src).toBe("https://www.googletagmanager.com/gtm.js?id=GTM-5CFD63CM");
  expect(loader.async).toBe(true);
  expect(document.querySelectorAll("#goldcenter-gtm-loader")).toHaveLength(1);
  expect(w.dataLayer).toHaveLength(2);
  expect(w.dataLayer[0]).toEqual({ event: "existing-event" });
  expect(w.dataLayer[1]).toMatchObject({ event: "gtm.js" });
});