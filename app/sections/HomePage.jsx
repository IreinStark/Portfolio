"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { EntryGate } from "../ui/EntryGate";
import { HeroSection } from "./HeroSection";
import { ProjectsSection } from "./ProjectsSection";
import { AboutMeSection } from "../components/AboutMeSection";

export function HomePage() {
  const reduce = useReducedMotion();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    document.body.style.overflow = entered ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [entered]);

  return (
    <>
      <EntryGate
        isOpen={!entered}
        onEnter={() => setEntered(true)}
        reduceMotion={reduce}
      />

      <main className="page" aria-hidden={!entered}>
        <header className="topbar">
          <a className="topbar-brand" href="#top">
            Portfolio
          </a>
          <nav className="topbar-nav" aria-label="Primary">
            <a className="topbar-link is-active" href="#projects">
              Work
            </a>
            <a className="topbar-link" href="#about">
              About
            </a>
          </nav>
        </header>

        <HeroSection />
        <ProjectsSection />
        <AboutMeSection />
      </main>
    </>
  );
}

