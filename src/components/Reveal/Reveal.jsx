import { useEffect, useRef, useState } from "react";

export default function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hidden = {
    up: "translate-y-10",
    // جاي من ناحية بداية السطر: يمين في العربي وشمال في الإنجليزي (مضاف لـ Home)
    start: "rtl:translate-x-10 ltr:-translate-x-10",
    // جاي من ناحية نهاية السطر: شمال في العربي ويمين في الإنجليزي
    end: "rtl:-translate-x-10 ltr:translate-x-10",
    scale: "scale-95",
  }[direction];

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        shown ? "translate-y-0 scale-100 opacity-100" : `opacity-0 ${hidden}`
      } ${className}`}
    >
      {children}
    </div>
  );
}
