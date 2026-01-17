"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const CARD_IMAGES = [
  "/assets/IMG_0631.jpg",
  "/assets/IMG_7075.jpg",
  "/assets/IMG_7254.jpg",
  "/assets/499F0C0C-CC30-43EC-BA5F-299A18A29B02.JPG",
  "/assets/IMG_7073_Original.jpg",
];

export function EntryGate({ isOpen, onEnter, reduceMotion }) {
  // Avoid hydration mismatches: pick random values only after the component mounts on the client.
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(null);
  const [pulseDur, setPulseDur] = useState(2.0);

  useEffect(() => {
    setMounted(true);
    setActiveIdx(Math.floor(Math.random() * CARD_IMAGES.length));
    setPulseDur(1.5 + Math.random());
  }, []);

  useEffect(() => {
    if (isOpen) return;
    // ensure overlay scroll lock is released
    document.body.style.overflow = "";
  }, [isOpen]);

  const overlay = {
    initial: reduceMotion ? { opacity: 1 } : { opacity: 1, filter: "blur(0px)", scale: 1 },
    exit: reduceMotion
      ? { opacity: 0, transition: { duration: 0.15 } }
      : { opacity: 0, filter: "blur(1.5px)", scale: 1.01, transition: { duration: 0.58, ease: [0.2, 0.8, 0.2, 1] } },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="gate" initial={overlay.initial} exit={overlay.exit}>
          <div className="gateBg" aria-hidden="true">
            <div className="gateTitle" aria-hidden="true">
              PORTFOLIO
            </div>
          </div>

          <div className="gateGrid" aria-label="Entry gallery">
            {CARD_IMAGES.map((src, idx) => (
              <div key={src} className="gateCard">
                <img className="gateImg" src={src} alt="" />

                {mounted && idx === activeIdx && (
                  <motion.button
                    type="button"
                    className="gateStar"
                    aria-label="Enter"
                    onClick={onEnter}
                    initial={false}
                    animate={
                      reduceMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: [0.86, 1, 0.86], scale: [1, 1.06, 1] }
                    }
                    transition={reduceMotion ? { duration: 0 } : { duration: pulseDur, ease: "easeInOut", repeat: Infinity }}
                  >
                    ★
                  </motion.button>
                )}
              </div>
            ))}
          </div>

          <div className="gateOverlays" aria-hidden="true">
            <div className="gateScan" />
            <div className="gateGrain" />
            <div className="gateVignette" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

