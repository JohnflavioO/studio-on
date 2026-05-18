import { useEffect } from 'react';

declare global {
  interface Window {
    ServiceCloudConfig: {
      companyId: string;
      primaryColor: string;
      welcomeMessage: string;
    };
  }
}

export const ServiceCloudWidget = () => {
  useEffect(() => {
    // Configura o objeto global
    window.ServiceCloudConfig = {
      companyId: "74fa-42ce-b7fd-d89415557f09",
      primaryColor: "#3b82f6",
      welcomeMessage: "Olá! Como podemos ajudar hoje?"
    };

    // Cria e insere o script
    const script = document.createElement('script');
    script.src = "https://service-cloud.lovable.app/widget.js";
    script.async = true;
    script.id = "service-cloud-widget-script";
    
    document.body.appendChild(script);

    return () => {
      // Limpeza opcional se necessário ao desmontar
      const existingScript = document.getElementById("service-cloud-widget-script");
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
      // Remove o widget injetado se ele criar elementos no DOM
      const widgetContainer = document.querySelector('.service-cloud-widget-container');
      if (widgetContainer) {
        widgetContainer.remove();
      }
    };
  }, []);

  return null;
};
