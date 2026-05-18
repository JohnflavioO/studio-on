import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

const CustomScripts = () => {
  const isLoaded = useRef(false);

  useEffect(() => {
    if (isLoaded.current) return;
    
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
          isLoaded.current = true;

          const injectInto = (html: string, target: HTMLElement) => {
            const container = document.createElement('div');
            container.innerHTML = html;
            
            // Extract and run scripts sequentially to preserve dependencies if any
            const nodes = Array.from(container.childNodes);
            nodes.forEach(node => {
              if (node.nodeName === 'SCRIPT') {
                const oldScript = node as HTMLScriptElement;
                const newScript = document.createElement('script');
                
                Array.from(oldScript.attributes).forEach(attr => {
                  newScript.setAttribute(attr.name, attr.value);
                });
                
                if (oldScript.innerHTML) {
                  newScript.innerHTML = oldScript.innerHTML;
                } else if (oldScript.text) {
                  newScript.text = oldScript.text;
                }
                
                target.appendChild(newScript);
              } else if (node.nodeType === 1) { // Element node
                target.appendChild(node.cloneNode(true));
              } else if (node.nodeType === 3) { // Text node
                // Skip empty text nodes between elements
                if (node.textContent?.trim()) {
                  target.appendChild(node.cloneNode(true));
                }
              }
            });
          };

          if (data.header_scripts) injectInto(data.header_scripts, document.head);
          if (data.footer_scripts) injectInto(data.footer_scripts, document.body);
        }
      } catch (err) {
        console.error("Failed to inject custom scripts:", err);
      }
    };

    // Use a delay to ensure it doesn't block critical rendering
    // but works quickly for the user
    if (document.readyState === 'complete') {
      injectScripts();
    } else {
      window.addEventListener('load', injectScripts, { once: true });
    }
  }, []);

  return null;
};

export default CustomScripts;
