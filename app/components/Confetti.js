"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Carrega react-confetti apenas no cliente, fora do bundle principal
// Regra: bundle-dynamic-imports — evita penalizar o bundle com lib usada por 6s
const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function Confetti() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [show, setShow] = useState(true);

  useEffect(() => {
    function updateSize() {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }
    updateSize();

    // passive: true melhora performance de scroll/resize (client-passive-event-listeners)
    window.addEventListener("resize", updateSize, { passive: true });
    const timer = setTimeout(() => setShow(false), 6000);

    return () => {
      window.removeEventListener("resize", updateSize);
      clearTimeout(timer);
    };
  }, []);

  if (!show) return null;

  return (
    <ReactConfetti
      width={windowSize.width}
      height={windowSize.height}
      numberOfPieces={350}
      recycle={false}
      style={{ position: "fixed", top: 0, left: 0, zIndex: 9999 }}
    />
  );
}
