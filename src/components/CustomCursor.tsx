import { useEffect, useRef } from "react";

/**
 * Custom cursor dengan 2-layer approach:
 * - outerRef: posisi mengikuti mouse (transform instant, no transition)
 * - innerRef: scale efek hover/click (CSS transition smooth)
 *
 * Ini memisahkan concern sehingga:
 * 1. Gerakan kursor = instant (tidak lag)
 * 2. Scale hover/click = smooth transition
 * 3. Tidak ada bug geser saat klik karena scale & posisi dipisah
 */
export default function CustomCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let isHovered = false;

    const onMouseMove = (e: MouseEvent) => {
      outer.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      
      // Sembunyikan custom cursor saat di area native scrollbar (tepi kanan)
      // Lebar scrollbar windows standar sekitar 17px
      if (e.clientX >= window.innerWidth - 24) {
        outer.style.opacity = "0";
      } else {
        outer.style.opacity = "1";
      }
    };

    // Sembunyikan saat mouse keluar dari layar browser
    const onMouseLeave = () => { outer.style.opacity = "0"; };
    const onMouseEnter = () => { outer.style.opacity = "1"; };

    // Scale hanya diubah pada inner — inner punya CSS transition
    const setScale = (s: number) => {
      inner.style.transform = `translate(-50%, -50%) scale(${s})`;
    };

    let hoverRaf = 0;
    const onMouseOver = (e: MouseEvent) => {
      cancelAnimationFrame(hoverRaf);
      hoverRaf = requestAnimationFrame(() => {
        const t = e.target as HTMLElement;
        const next =
          t.tagName === "A" ||
          t.tagName === "BUTTON" ||
          !!t.closest("a") ||
          !!t.closest("button") ||
          t.classList.contains("cursor-pointer");

        if (next !== isHovered) {
          isHovered = next;
          setScale(isHovered ? 4 : 1);
        }
      });
    };

    const onMouseDown = () => setScale(isHovered ? 3.2 : 0.65);
    const onMouseUp = () => setScale(isHovered ? 4 : 1);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseover", onMouseOver, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      cancelAnimationFrame(hoverRaf);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  return (
    // Outer: wrapper tipis di posisi kursor, tanpa transisi (instant)
    <div
      ref={outerRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:block mix-blend-difference"
      style={{ willChange: "transform" }}
    >
      {/* Inner: dot putih 
          Karena outer punya mix-blend-difference, dot putih ini akan:
          — di background putih jadi hitam
          — di atas elemen hitam jadi putih */}
      <div
        ref={innerRef}
        className="w-3 h-3 rounded-full bg-white"
        style={{
          transform: "translate(-50%, -50%) scale(1)",
          transition: "transform 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />
    </div>
  );
}
