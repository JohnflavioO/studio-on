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

          // Helper to inject scripts correctly
          const injectInto = (html: string, target: HTMLElement) => {
            const container = document.createElement('div');
            container.innerHTML = html;
            
            const nodes = Array.from(container.childNodes);
            nodes.forEach(node => {
              if (node.nodeName === 'SCRIPT') {
                const oldScript = node as HTMLScriptElement;
                const newScript = document.createElement('script');
                
                // Copy all attributes
                Array.from(oldScript.attributes).forEach(attr => {
                  newScript.setAttribute(attr.name, attr.value);
                });
                
                // Copy internal content
                if (oldScript.innerHTML) {
                  newScript.innerHTML = oldScript.innerHTML;
                } else if (oldScript.text) {
                  newScript.text = oldScript.text;
                }
                
                target.appendChild(newScript);
              } else {
                // For styles, metas, etc.
                target.appendChild(node.cloneNode(true));
              }
            });
          };

          // Inject Header Scripts
          if (data.header_scripts) {
            injectInto(data.header_scripts, document.head);
          }

          // Inject Footer Scripts
          if (data.footer_scripts) {
            injectInto(data.footer_scripts, document.body);
          }
        }
      } catch (err) {
        console.error("Failed to inject custom scripts:", err);
      }
    };

    // Use a small delay to ensure it doesn't block initial LCP
    const timer = setTimeout(() => {
      injectScripts();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return null;
};

export default CustomScripts;
