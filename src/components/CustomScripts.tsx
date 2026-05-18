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
            const headRange = document.createRange().createContextualFragment(data.header_scripts);
            document.head.appendChild(headRange);
          }

          // Inject Footer Scripts
          if (data.footer_scripts) {
            const footerRange = document.createRange().createContextualFragment(data.footer_scripts);
            document.body.appendChild(footerRange);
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
