// Contatos usados no site institucional, num lugar só.
export const WHATSAPP_NUMBER = "5585999132494";
export const PHONE_DISPLAY = "(85) 99913-2494";
export const EMAIL = "contato@studioondesign.com.br";

export const whatsappLink = (message = "Olá, vim do site e gostaria de um orçamento") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
