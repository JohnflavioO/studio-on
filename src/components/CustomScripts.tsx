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
          console.error("Error fetching custom scripts:", error);
          // If it fails, we'll try again once on next mount or keep it false
          return;
        }

        if (data) {
          console.log("Injecting scripts into the site...");
          isLoaded.current = true;

          const injectInto = (html: string, target: HTMLElement) => {
            const container = document.createElement('div');
            container.innerHTML = html;
            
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

    // Running immediately to ensure visibility, but after current execution stack
    const handleLoad = () => {
      // Small timeout to ensure RLS/Network is ready and not blocking initial paint
      setTimeout(injectScripts, 100);
    };

    if (document.readyState === 'complete') {
      handleLoad();
    } else {
      window.addEventListener('load', handleLoad, { once: true });
    }
  }, []);

  return null;
};

export default CustomScripts;
