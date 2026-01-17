"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

function useTypewriterLoop(text) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState("");

  useEffect(() => {
    if (reduce) {
      setOut(text);
      return;
    }

    let i = 0;
    let dir = 1;
    let t = null;

    const typeSpeed = 38;
    const deleteSpeed = 22;
    const holdFull = 1100;
    const holdEmpty = 350;

    const tick = () => {
      i += dir;
      i = Math.max(0, Math.min(text.length, i));
      setOut(text.slice(0, i));

      if (i === text.length) {
        dir = -1;
        t = window.setTimeout(tick, holdFull);
        return;
      }
      if (i === 0 && dir === -1) {
        dir = 1;
        t = window.setTimeout(tick, holdEmpty);
        return;
      }

      t = window.setTimeout(tick, dir === 1 ? typeSpeed : deleteSpeed);
    };

    t = window.setTimeout(tick, 120);
    return () => {
      if (t) window.clearTimeout(t);
    };
  }, [reduce, text]);

  return out;
}

export function HeroSection() {
  const headline = useMemo(() => "HELLO, I AM IREOLUWATOMI OGUNSAN", []);
  const typed = useTypewriterLoop(headline);

  return (
    <section className="hero" id="top" aria-label="Hero">
      <div className="hero-left">
        <h1 className="hero-title" aria-label={headline}>
          {typed}
          <span className="caret" aria-hidden="true" />
        </h1>

        <p className="hero-sub">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna
          aliqua.
        </p>
        <p className="hero-sub">
          Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </p>
        <p className="hero-sub">
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        </p>
      </div>

      <div className="hero-right" aria-hidden="true">
        <div className="collage">
          <img src="/assets/IMG_7254.jpg" alt="" />
          <img className="collage-piece p1" src="/assets/IMG_7254.jpg" alt="" />
          <img className="collage-piece p2" src="/assets/IMG_7254.jpg" alt="" />
          <img className="collage-piece p3" src="/assets/IMG_7254.jpg" alt="" />
        </div>
      </div>
    </section>
  );
}

