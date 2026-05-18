import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const CustomScripts = () => {
  useEffect(() => {
    const injectScripts = async () => {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('header_scripts, footer_scripts')
          .single();

        if (error) {
          console.error("Error fetching custom scripts:", error);
          return;
        }

        if (data) {
          // Inject Header Scripts
          if (data.header_scripts) {
            const container = document.createElement('div');
            container.innerHTML = data.header_scripts;
            Array.from(container.querySelectorAll('script')).forEach(oldScript => {
              const newScript = document.createElement('script');
              Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
              newScript.text = oldScript.text;
              document.head.appendChild(newScript);
            });
            // Also append non-script elements (like style or meta)
            Array.from(container.childNodes).forEach(node => {
              if (node.nodeName !== 'SCRIPT') document.head.appendChild(node.cloneNode(true));
            });
          }

          // Inject Footer Scripts
          if (data.footer_scripts) {
            const container = document.createElement('div');
            container.innerHTML = data.footer_scripts;
            Array.from(container.querySelectorAll('script')).forEach(oldScript => {
              const newScript = document.createElement('script');
              Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
              newScript.text = oldScript.text;
              document.body.appendChild(newScript);
            });
            // Also append non-script elements
            Array.from(container.childNodes).forEach(node => {
              if (node.nodeName !== 'SCRIPT') document.body.appendChild(node.cloneNode(true));
            });
          }
        }
      } catch (err) {
        console.error("Failed to inject custom scripts:", err);
      }
    };

    injectScripts();
  }, []);

  return null;
};

export default CustomScripts;
