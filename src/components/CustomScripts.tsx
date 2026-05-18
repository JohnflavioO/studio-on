import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

const CustomScripts = () => {
  const isLoaded = useRef(false);

  useEffect(() => {
    if (isLoaded.current) return;
    
    const injectScripts = async () => {
      try {
        console.log("Fetching custom scripts...");
        const { data, error } = await supabase
          .from('site_settings')
          .select('header_scripts, footer_scripts')
          .single();

        if (error) {
          if (error.code !== 'PGRST116') {
            console.error("Error fetching custom scripts:", error);
          }
          return;
        }

        if (data) {
          console.log("Injecting scripts into the site...");
          isLoaded.current = true;

          const executeScripts = (html: string, target: HTMLElement) => {
            if (!html) return;
            
            const container = document.createElement('div');
            container.innerHTML = html;
            
            // Handle all elements, not just scripts
            const nodes = Array.from(container.childNodes);
            nodes.forEach(node => {
              if (node.nodeName === 'SCRIPT') {
                const oldScript = node as HTMLScriptElement;
                const newScript = document.createElement('script');
                
                // Copy all attributes
                Array.from(oldScript.attributes).forEach(attr => {
                  newScript.setAttribute(attr.name, attr.value);
                });
                
                // Copy inline content
                if (oldScript.innerHTML) {
                  newScript.innerHTML = oldScript.innerHTML;
                } else if (oldScript.textContent) {
                  newScript.textContent = oldScript.textContent;
                }
                
                console.log(`Injecting script: ${oldScript.src || 'inline script'}`);
                target.appendChild(newScript);
              } else {
                // For other elements (like divs, styles, or text), just append a clone
                target.appendChild(node.cloneNode(true));
              }
            });
          };

          if (data.header_scripts) executeScripts(data.header_scripts, document.head);
          if (data.footer_scripts) executeScripts(data.footer_scripts, document.body);
        }
      } catch (err) {
        console.error("Failed to inject custom scripts:", err);
      }
    };

    // Run as soon as possible, but ensure DOM is ready for head/body access
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
      injectScripts();
    } else {
      document.addEventListener('DOMContentLoaded', injectScripts, { once: true });
    }
  }, []);

  return null;
};

export default CustomScripts;
