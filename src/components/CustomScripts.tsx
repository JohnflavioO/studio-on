import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

const CustomScripts = () => {
  const isLoaded = useRef(false);

  useEffect(() => {
    if (isLoaded.current) return;
    
    const injectScripts = async () => {
      try {
        console.log("Fetching custom scripts from database...");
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
          console.log("Processing scripts for injection...");
          isLoaded.current = true;

          const executeScripts = (html: string, target: HTMLElement) => {
            if (!html) return;
            
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = html;
            
            const nodes = Array.from(tempDiv.childNodes);
            nodes.forEach(node => {
              if (node.nodeName === 'SCRIPT') {
                const oldScript = node as HTMLScriptElement;
                const newScript = document.createElement('script');
                
                // Copy all attributes (src, async, defer, etc.)
                Array.from(oldScript.attributes).forEach(attr => {
                  newScript.setAttribute(attr.name, attr.value);
                });
                
                // Copy internal content for inline scripts
                if (oldScript.innerHTML) {
                  newScript.innerHTML = oldScript.innerHTML;
                } else if (oldScript.textContent) {
                  newScript.textContent = oldScript.textContent;
                }
                
                // Important: for dynamic scripts, setting async=false ensures they execute in order if needed,
                // but usually for widgets, we keep the original attributes.
                console.log(`Injecting script element: ${oldScript.src || 'inline'}`);
                target.appendChild(newScript);
              } else if (node.nodeType === 1) { // Element node (div, link, etc)
                target.appendChild(node.cloneNode(true));
              } else if (node.nodeType === 3) { // Text node
                target.appendChild(document.createTextNode(node.textContent || ''));
              }
            });
          };

          if (data.header_scripts) {
            console.log("Injecting header scripts...");
            executeScripts(data.header_scripts, document.head);
          }
          if (data.footer_scripts) {
            console.log("Injecting footer scripts...");
            executeScripts(data.footer_scripts, document.body);
          }
        }
      } catch (err) {
        console.error("Critical error in CustomScripts:", err);
      }
    };

    // We use a small delay to ensure the DOM is fully stable
    // and to avoid any race conditions with hydration
    const handleInjection = () => {
      setTimeout(injectScripts, 500);
    };

    if (document.readyState === 'complete') {
      handleInjection();
    } else {
      window.addEventListener('load', handleInjection, { once: true });
    }
  }, []);

  return null;
};

export default CustomScripts;
