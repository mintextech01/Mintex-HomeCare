import { WHATSAPP_URL } from "@/config/contact";
import { MessageCircle } from "lucide-react";

// Desktop only: on phones and tablets WhatsApp is in the sticky bottom bar (see Header).
const WhatsAppButton = () => (
  <a
    href={WHATSAPP_URL}
    target="_blank"
    rel="noopener noreferrer"
    // Design audit: white with a blue icon (was a black circle); fills blue on hover.
    className="theme-el fixed bottom-24 right-4 md:right-6 z-40 h-12 w-12 md:h-14 md:w-14 rounded-full bg-background text-primary border border-border shadow-lg hidden lg:flex items-center justify-center transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
    aria-label="Chat on WhatsApp"
  >
    <MessageCircle className="h-6 w-6" />
  </a>
);

export default WhatsAppButton;
