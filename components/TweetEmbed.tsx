"use client";

import { useEffect, useRef } from "react";
import { loadTwitterWidgets } from "@/lib/twitter";

export default function TweetEmbed({ tweetId }: { tweetId: string }) {
  const tweetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = tweetRef.current;
    if (!host) return;
    const container = document.createElement("div");
    host.appendChild(container);
    let cancelled = false;
    let started = false;
    async function embed() {
      if (started) return;
      started = true;
      try {
        const widgets = await loadTwitterWidgets();
        if (!cancelled) await widgets.createTweet(tweetId, container, { theme: "dark", dnt: true });
      } catch {
        // The ordinary link remains usable when X is blocked or unavailable.
      }
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void embed();
      }
    }, { rootMargin: "200px" });
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
      container.remove();
    };
  }, [tweetId]);

  return (
    <section className="my-6" aria-label="Publicación en X">
      <div ref={tweetRef} />
      <a href={`https://x.com/i/status/${tweetId}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline underline-offset-4 hover:text-blue-300">
        Ver publicación en X ↗
      </a>
    </section>
  );
}
