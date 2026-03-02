import { useState, useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function useTypingEffect(
  text: string,
  speed: number = 80,
  startDelay: number = 0
): { displayText: string; isComplete: boolean } {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(text);
      setIsComplete(true);
      return;
    }

    setDisplayText("");
    setIsComplete(false);
    let index = 0;

    const startTimeout = setTimeout(() => {
      const interval = setInterval(() => {
        if (index < text.length) {
          setDisplayText(text.slice(0, index + 1));
          index++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
        }
      }, speed);

      return () => clearInterval(interval);
    }, startDelay);

    return () => clearTimeout(startTimeout);
  }, [text, speed, startDelay, prefersReducedMotion]);

  return { displayText, isComplete };
}
