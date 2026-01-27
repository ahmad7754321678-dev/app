import { MessageCircle } from "lucide-react";

const WhatsAppButton = () => {
  return (
    <a 
      href="https://wa.me/967738222517" 
      target="_blank" 
      rel="noopener noreferrer"
      className="whatsapp-btn"
      data-testid="whatsapp-btn"
      aria-label="تواصل معنا عبر واتساب"
    >
      <MessageCircle className="w-7 h-7 text-white" />
    </a>
  );
};

export default WhatsAppButton;
