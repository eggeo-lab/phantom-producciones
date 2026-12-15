"use client";

import { useEffect } from "react";

/**
 * Orquestador de movimiento. GSAP se descarga después de la hidratación y solo si el usuario no pidió
 * reducir animaciones. Sin JavaScript todo el contenido queda visible.
 */
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false, clean = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText")]);
      await document.fonts.ready;
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);

      // Scroll suave solo con mouse: en táctil manda el sistema.
      let lenis: import("lenis").default | undefined, tick: ((t: number) => void) | undefined;
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const { default: Lenis } = await import("lenis");
        if (dead) return;
        lenis = new Lenis({ lerp: 0.14, anchors: { duration: 1.3, easing: (x: number) => 1 - (1 - x) ** 4 } });
        lenis.on("scroll", ScrollTrigger.update);
        tick = (t) => lenis!.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }

      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 761px)", small: "(max-width: 760px)" }, (c) => {
        const { wide } = c.conditions as { wide: boolean };

        // Hero: atravesar la máscara
        const hero = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 0.5 }, defaults: { ease: "none" } });
        hero.to(".hero__copy", { yPercent: -18, autoAlpha: 0, duration: 0.34 }, 0)
          .to(".hero__star, .hero__foot", { autoAlpha: 0, duration: 0.16 }, 0)
          .to(".hero__star .starburst", { rotate: 70, scale: 1.4, duration: 0.2 }, 0)
          .to(".eye", { scale: wide ? 8 : 11, ease: "power2.in", duration: 0.86 }, 0)
          .to(".eye", { autoAlpha: 0, duration: 0.14 }, 0.72)
          .to(".hero__photo", { x: 0, y: 0, scale: 1.02, ease: "power1.inOut", duration: 1 }, 0);

        // Títulos: suben desde la sombra, línea por línea
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1.05, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: el, start: "top 86%" } }) });
        });

        // Manifiesto: cada principio se entinta al leerlo
        gsap.utils.toArray<HTMLElement>("[data-ink]").forEach((el) => {
          SplitText.create(el, { type: "words", autoSplit: true, onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.56 }, { opacity: 1, stagger: 0.5, ease: "none", scrollTrigger: { trigger: el, start: "top 88%", end: "top 48%", scrub: 0.3 } }) });
        });

        // Imágenes: se revelan como una hoja que se levanta de la pantalla
        gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((el) => {
          const inner = el.querySelector("img, canvas");
          gsap.timeline({ scrollTrigger: { trigger: el, start: "top 84%" } })
            .fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "expo.inOut", clearProps: "clipPath" })
            .fromTo(inner, { scale: 1.18 }, { scale: 1, duration: 1.5, ease: "expo.out" }, 0.15);
        });

        // Packs: los clips se graban hacia la izquierda
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          gsap.fromTo(el, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: wide ? "top 66%" : "top 74%", scrub: 0.5 } });
        });

        if (wide) {
          gsap.fromTo(".person--joaquin", { y: 90 }, { y: -90, ease: "none", scrollTrigger: { trigger: ".person--joaquin", start: "top bottom", end: "bottom top", scrub: true } });
          gsap.utils.toArray<HTMLElement>(".work").forEach((el, i) => { if (i % 2) gsap.fromTo(el, { y: 70 }, { y: -70, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }); });
        }
      });

      clean = () => { mm.revert(); if (tick) gsap.ticker.remove(tick); lenis?.destroy(); };
      // El recorrido del hero se suma después de la hidratación: se vuelve a la sección pedida en la URL.
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target) requestAnimationFrame(() => (lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView()));
    })();
    return () => { dead = true; clean(); };
  }, []);
  return null;
}
