import { useState, useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface TypingCycleOptions {
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseDuration?: number;
}

export function useTypingCycle(
  strings: string[],
  options: TypingCycleOptions = {}
): { displayText: string; currentIndex: number } {
  const { typeSpeed = 80, deleteSpeed = 40, pauseDuration = 2000 } = options;
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">(
    "typing"
  );
  const [charIndex, setCharIndex] = useState(0);

  const currentString = strings[currentIndex] ?? "";

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(currentString);
      return;
    }

    if (phase === "typing") {
      if (charIndex < currentString.length) {
        const timeout = setTimeout(() => {
          setDisplayText(currentString.slice(0, charIndex + 1));
          setCharIndex((c) => c + 1);
        }, typeSpeed);
        return () => clearTimeout(timeout);
      } else {
        setPhase("pausing");
      }
    }

    if (phase === "pausing") {
      const timeout = setTimeout(() => setPhase("deleting"), pauseDuration);
      return () => clearTimeout(timeout);
    }

    if (phase === "deleting") {
      if (charIndex > 0) {
        const timeout = setTimeout(() => {
          setCharIndex((c) => c - 1);
          setDisplayText(currentString.slice(0, charIndex - 1));
        }, deleteSpeed);
        return () => clearTimeout(timeout);
      } else {
        setCurrentIndex((i) => (i + 1) % strings.length);
        setPhase("typing");
      }
    }
  }, [
    phase,
    charIndex,
    currentString,
    typeSpeed,
    deleteSpeed,
    pauseDuration,
    prefersReducedMotion,
    strings.length,
  ]);

  // Reset when cycling to next string (reduced motion)
  useEffect(() => {
    if (!prefersReducedMotion) return;
    const interval = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % strings.length);
    }, pauseDuration + 1000);
    return () => clearInterval(interval);
  }, [prefersReducedMotion, strings.length, pauseDuration]);

  return { displayText, currentIndex };
}
