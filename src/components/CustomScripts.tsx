import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const CustomScripts = () => {
  useEffect(() => {
    let headerContainer: HTMLDivElement | null = null;
    let footerContainer: HTMLDivElement | null = null;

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
          // Cleanup existing containers if they exist
          document.getElementById('custom-header-scripts')?.remove();
          document.getElementById('custom-footer-scripts')?.remove();

          if (data.header_scripts) {
            headerContainer = document.createElement('div');
            headerContainer.id = 'custom-header-scripts';
            headerContainer.style.display = 'none';
            document.head.appendChild(headerContainer);
            
            const range = document.createRange();
            range.setStart(headerContainer, 0);
            headerContainer.appendChild(range.createContextualFragment(data.header_scripts));
          }

          if (data.footer_scripts) {
            footerContainer = document.createElement('div');
            footerContainer.id = 'custom-footer-scripts';
            footerContainer.style.display = 'none';
            document.body.appendChild(footerContainer);
            
            const range = document.createRange();
            range.setStart(footerContainer, 0);
            footerContainer.appendChild(range.createContextualFragment(data.footer_scripts));
          }
        }
      } catch (err) {
        console.error("Failed to inject custom scripts:", err);
      }
    };

    injectScripts();

    return () => {
      document.getElementById('custom-header-scripts')?.remove();
      document.getElementById('custom-footer-scripts')?.remove();
    };
  }, []);

  return null;
};

export default CustomScripts;
