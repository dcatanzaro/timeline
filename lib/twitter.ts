interface TwitterWidgets {
  createTweet: (id: string, container: HTMLElement, options: { theme: string; dnt: boolean }) => Promise<HTMLElement | undefined>;
}

declare global {
  interface Window {
    twttr?: { widgets?: TwitterWidgets };
  }
}

let loading: Promise<TwitterWidgets> | undefined;

export function loadTwitterWidgets(): Promise<TwitterWidgets> {
  if (window.twttr?.widgets) return Promise.resolve(window.twttr.widgets);
  if (loading) return loading;
  loading = new Promise<TwitterWidgets>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "twitter-widgets";
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    const timeout = window.setTimeout(() => fail(), 15000);
    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("No se pudo cargar el embed de X."));
    }
    script.onload = () => {
      window.clearTimeout(timeout);
      if (window.twttr?.widgets) resolve(window.twttr.widgets);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
