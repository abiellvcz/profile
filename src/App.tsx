import { useEffect } from "react";
import Lenis from "lenis";
import { Analytics } from "@vercel/analytics/react";
import { NeonCursorRibbon } from "./components/ui/NeonCursorRibbon";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/sections/Hero";
import { About } from "./components/sections/About";
import { Skills } from "./components/sections/Skills";
import { Experiments } from "./components/sections/Experiments";
import { Interests } from "./components/sections/Interests";
import { Highlights } from "./components/sections/Highlights";
import { Footer } from "./components/Footer";

export function App() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest('a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      if (href === "#top") {
        event.preventDefault();
        lenis.scrollTo(0);
        return;
      }

      const destination = document.querySelector(href);
      if (destination instanceof HTMLElement) {
        event.preventDefault();
        lenis.scrollTo(destination);
      }
    };

    document.addEventListener("click", onAnchorClick);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    rafId = window.requestAnimationFrame(raf);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div id="top" className="page-shell">
      <NeonCursorRibbon />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experiments />
        <Interests />
        <Highlights />
      </main>
      <Footer />
      <Analytics />
    </div>
  );
}

export default App;