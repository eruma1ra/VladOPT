const counterId = 115161045;
const storageKey = "vladopt.analytics";
type Ym = ((id: number, method: string, ...args: unknown[]) => void) & {
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: Ym;
  }
}

export function publicPage(path: string) {
  return window.location.hostname === "vladopt.ru" &&
    /^\/(?:about|contacts|(?:news|catalog)(?:\/\d+)?)?\/?$/.test(path);
}

export function getChoice() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export function saveChoice(allowed: boolean) {
  try {
    localStorage.setItem(storageKey, allowed ? "yes" : "no");
  } catch {
    // Browsers can disable storage. Keep the choice in memory for this page.
  }
}

let previousPage = "";

export function recordView(path: string) {
  if (!publicPage(path)) return;
  const url = window.location.origin + path;
  if (previousPage === url) return;

  if (!window.ym) {
    const queue: Ym = (...args) => { queue.a!.push(args); };
    queue.a = [];
    queue.l = Date.now();
    window.ym = queue;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counterId;
    document.head.appendChild(script);
    queue(counterId, "init", {
      defer: true,
      accurateTrackBounce: true,
      webvisor: false,
      clickmap: false,
      trackLinks: false,
    });
  }

  // Never send search strings, fragments, form contents or private routes.
  const source = document.referrer.match(/^https?:\/\/[^/]+/)?.[0] ?? "";
  window.ym(counterId, "hit", url, { referer: previousPage || source });
  previousPage = url;
}

export function recordRequest() {
  if (previousPage && publicPage(window.location.pathname)) {
    try {
      window.ym?.(counterId, "reachGoal", "request_sent");
    } catch {
      // Analytics failures must not turn a successful submission into an error.
    }
  }
}
