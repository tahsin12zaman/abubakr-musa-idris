"use client";

import { usePathname } from "next/navigation";
import { ReactNode, useEffect } from "react";

type MotionSystemProps = {
  children: ReactNode;
};

export function MotionSystem({ children }: MotionSystemProps) {
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const revealElements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    if (reducedMotion || !("IntersectionObserver" in window)) {
      if (!reducedMotion) {
        revealElements.forEach((element) => {
          element.animate([{ opacity: 1, transform: "none" }], {
            duration: 0,
            fill: "forwards",
          });
        });
      }
      return;
    }

    const revealAnimations: Animation[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          const index = revealElements.indexOf(element);
          const animation = element.animate(
            [
              { opacity: 0, transform: "translateY(24px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 700,
              delay: Math.min(Math.max(index, 0) % 4, 3) * 90,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "forwards",
            },
          );
          revealAnimations.push(animation);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" },
    );

    revealElements.forEach((element) => observer.observe(element));

    const parallaxElements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    let frame = 0;

    const updateParallax = () => {
      frame = 0;
      parallaxElements.forEach((element) => {
        const speed = Number(element.dataset.parallax || 0.08);
        const rect = element.getBoundingClientRect();
        const offset =
          (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
        element.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
      });
    };

    const requestParallax = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateParallax);
    };

    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax);

    const pointerMove = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", pointerMove, { passive: true });

    const tiltElements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-tilt]"),
    );
    const tiltCleanups = tiltElements.map((element) => {
      const tilt = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        element.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
        element.style.setProperty("--tilt-y", `${(x * 6).toFixed(2)}deg`);
        element.style.setProperty("--depth-x", `${(x * 12).toFixed(2)}px`);
        element.style.setProperty("--depth-y", `${(y * 12).toFixed(2)}px`);
      };
      const resetTilt = () => {
        element.style.setProperty("--tilt-x", "0deg");
        element.style.setProperty("--tilt-y", "0deg");
        element.style.setProperty("--depth-x", "0px");
        element.style.setProperty("--depth-y", "0px");
      };
      element.addEventListener("pointermove", tilt);
      element.addEventListener("pointerleave", resetTilt);
      return () => {
        element.removeEventListener("pointermove", tilt);
        element.removeEventListener("pointerleave", resetTilt);
      };
    });

    const magneticElements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-magnetic]"),
    );
    const cleanups = magneticElements.map((element) => {
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.16;
        element.style.setProperty("--magnetic-x", `${x.toFixed(2)}px`);
        element.style.setProperty("--magnetic-y", `${y.toFixed(2)}px`);
      };
      const reset = () => {
        element.style.setProperty("--magnetic-x", "0px");
        element.style.setProperty("--magnetic-y", "0px");
      };

      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", reset);
      return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", reset);
      };
    });

    return () => {
      observer.disconnect();
      revealAnimations.forEach((animation) => animation.cancel());
      window.removeEventListener("scroll", requestParallax);
      window.removeEventListener("resize", requestParallax);
      window.removeEventListener("pointermove", pointerMove);
      if (frame) window.cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      tiltCleanups.forEach((cleanup) => cleanup());
    };
  }, [pathname]);

  return (
    <div key={pathname} className="route-transition flex min-h-screen flex-col">
      {children}
    </div>
  );
}
