import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /** Kept for call-site compatibility; ignored. */
  delay?: number;
  /** Kept for call-site compatibility; ignored. */
  from?: "bottom" | "left" | "right" | "scale" | "depth" | "flip3d" | "rotateUp" | "blur";
  duration?: number;
  once?: boolean;
}

/**
 * Design audit (2026-11-30): the scroll fade-up is switched off site-wide — "every block fades up
 * on scroll" is a default of AI site builders and makes the page feel slower. Content is simply
 * there. This wrapper now renders a plain <div> so the ~100 existing call sites keep working.
 * The home hero keeps its own one-time entrance (it uses motion directly, not this component).
 * To bring the fade back, restore this file from D:\MintexHomeCare\_backup-before-audit-phase1.
 */
const AnimatedSection = ({ children, className = "" }: Props) => (
  <div className={className}>{children}</div>
);

export default AnimatedSection;
