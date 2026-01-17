"use client";

import { motion, useReducedMotion } from "framer-motion";

const STRIPS = [
  {
    key: "identity",
    label: "Identity / Philosophy",
    title: "Taste-led, quiet systems.",
    body:
      "I build interfaces that feel inevitable: calm motion, clear hierarchy, and detail-first execution. If it feels loud, I remove it.",
    img: "/assets/IMG_0631.jpg",
    overlap: 18,
  },
  {
    key: "soft-skills",
    label: "Soft Skills",
    title: "Focused. Reliable. Calm.",
    body:
      "I communicate clearly, iterate fast, and keep quality consistent. I care about pacing, not just pixels.",
    img: "/assets/IMG_7075.jpg",
    overlap: 22,
  },
  {
    key: "experience",
    label: "Experience",
    title: "From concept to shipped.",
    body:
      "I like tight feedback loops—design, build, refine. I aim for experiences that feel premium without looking expensive.",
    img: "/assets/IMG_7254.jpg",
    overlap: 14,
  },
  {
    key: "education",
    label: "Education",
    title: "Depth over volume.",
    body:
      "I learn by building systems. The goal is not more features—it’s better decisions and cleaner execution.",
    img: "/assets/499F0C0C-CC30-43EC-BA5F-299A18A29B02.JPG",
    overlap: 20,
  },
  {
    key: "interests",
    label: "Interests & Tools",
    title: "Cinematic UI, minimal craft.",
    body:
      "Motion that supports meaning. Tooling that stays out of the way. I treat images like archival material—curated, cropped, intentional.",
    img: "/assets/IMG_7073_Original.jpg",
    overlap: 10,
  },
];

export function AboutMeSection() {
  const reduce = useReducedMotion();

  return (
    <motion.section
      id="about"
      className="aboutArchive"
      aria-label="About me"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <header className="aboutArchiveHeader">
        <div className="aboutArchiveLabel">
          <span>ABOUT</span>
          <span className="slash">/</span>
          <span>ME</span>
        </div>
      </header>

      <div className="aboutArchiveStack" role="list">
        {STRIPS.map((s, i) => (
          <motion.article
            key={s.key}
            className="archiveStrip"
            role="listitem"
            style={{ ["--img"]: `url(${s.img})`, ["--overlap"]: `${s.overlap}px`, ["--z"]: `${10 - i}` }}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.55 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="stripMeta">
              <span className="stripIndex">{String(i + 1).padStart(2, "0")}</span>
              <span className="stripLabel">{s.label}</span>
            </div>
            <div className="stripBody">
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
}

