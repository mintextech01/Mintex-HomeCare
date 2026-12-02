import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggle = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", toggle);
    return () => window.removeEventListener("scroll", toggle);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo(0, 0)}
      // Hidden on phones: a third floating bubble there covers page content (WhatsApp and
      // accessibility buttons stay). Desktop keeps it at a 44px tap size.
      // Design audit: white with a blue icon (was a black circle); fills blue on hover.
      className="theme-el fixed bottom-44 right-4 md:right-6 z-40 h-11 w-11 rounded-full bg-background text-primary border border-border shadow-lg hidden md:flex items-center justify-center transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
      aria-label="Scroll to top"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};

export default ScrollToTop;
