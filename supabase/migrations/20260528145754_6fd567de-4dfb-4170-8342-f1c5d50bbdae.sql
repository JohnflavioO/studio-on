ALTER TABLE public.site_settings 
ADD COLUMN IF NOT EXISTS popup_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS popup_title TEXT DEFAULT 'Espere! Tem desconto pra você 🎁',
ADD COLUMN IF NOT EXISTS popup_description TEXT DEFAULT 'Ganhe 10% de desconto em qualquer serviço da Studio On Design. Aproveite agora!',
ADD COLUMN IF NOT EXISTS popup_discount_text TEXT DEFAULT '10% OFF',
ADD COLUMN IF NOT EXISTS popup_button_text TEXT DEFAULT 'Quero meu desconto!',
ADD COLUMN IF NOT EXISTS popup_whatsapp_link TEXT DEFAULT 'https://wa.me/5585999132494?text=Olá! Vi a oferta de 10%25 de desconto no site e gostaria de aproveitar!';

-- Update the existing row with default values
UPDATE public.site_settings 
SET 
  popup_active = true,
  popup_title = 'Espere! Tem desconto pra você 🎁',
  popup_description = 'Ganhe 10% de desconto em qualquer serviço da Studio On Design. Aproveite agora!',
  popup_discount_text = '10% OFF',
  popup_button_text = 'Quero meu desconto!',
  popup_whatsapp_link = 'https://wa.me/5585999132494?text=Olá! Vi a oferta de 10%25 de desconto no site e gostaria de aproveitar!'
WHERE id = '00000000-0000-0000-0000-000000000001';
