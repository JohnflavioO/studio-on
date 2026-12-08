(function() {
  console.log("ServiceCloud Widget: Inicializando...");

  // 1. Localizar o próprio script para pegar o company-id e a URL base
  const script = document.currentScript || (function() {
    const scripts = document.getElementsByTagName('script');
    for (let i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && scripts[i].src.includes('widget.js')) {
        return scripts[i];
      }
    }
    return scripts[scripts.length - 1];
  })();

  const companyId = script.getAttribute('data-company-id');
  if (!companyId) {
    console.error('ServiceCloud Widget Error: data-company-id não encontrado na tag script.');
    return;
  }

  // Pegar a URL base (ex: https://dominio.com) a partir da URL do script
  const scriptUrl = new URL(script.src);
  const baseUrl = scriptUrl.origin;

  console.log(`ServiceCloud Widget: Carregando para empresa ${companyId} a partir de ${baseUrl}`);

  // 2. Criar estilos para o botão e o iframe
  const style = document.createElement('style');
  style.innerHTML = `
    #service-cloud-widget-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    #service-cloud-widget-button {
      width: 60px;
      height: 60px;
      border-radius: 30px;
      background-color: #006fee;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    #service-cloud-widget-button:hover {
      transform: scale(1.1);
    }
    #service-cloud-widget-button svg {
      width: 30px;
      height: 30px;
      fill: white;
    }
    #service-cloud-widget-iframe-container {
      position: absolute;
      bottom: 80px;
      right: 0;
      width: 380px;
      height: 600px;
      max-height: calc(100vh - 120px);
      max-width: calc(100vw - 40px);
      background: white;
      border-radius: 16px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      overflow: hidden;
      display: none;
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    #service-cloud-widget-iframe-container.visible {
      display: block;
      opacity: 1;
      transform: translateY(0);
    }
    #service-cloud-widget-iframe {
      width: 100%;
      height: 100%;
      border: none;
    }
  `;
  document.head.appendChild(style);

  // 3. Criar a estrutura do widget
  const container = document.createElement('div');
  container.id = 'service-cloud-widget-container';

  const button = document.createElement('div');
  button.id = 'service-cloud-widget-button';
  button.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.2L4 17.2V4H20V16Z" />
    </svg>
  `;

  const iframeContainer = document.createElement('div');
  iframeContainer.id = 'service-cloud-widget-iframe-container';

  const iframe = document.createElement('iframe');
  iframe.id = 'service-cloud-widget-iframe';
  iframe.src = `${baseUrl}/#/chat-widget/${companyId}`;
  iframe.title = 'ServiceCloud Chat';

  iframeContainer.appendChild(iframe);
  container.appendChild(iframeContainer);
  container.appendChild(button);

  function injectWidget() {
    if (!document.body) {
      setTimeout(injectWidget, 50);
      return;
    }
    document.body.appendChild(container);

    // 4. Lógica de toggle
    let isOpen = false;
    button.onclick = function() {
      isOpen = !isOpen;
      if (isOpen) {
        iframeContainer.style.display = 'block';
        setTimeout(() => {
          iframeContainer.classList.add('visible');
        }, 10);
        button.innerHTML = `
          <svg viewBox="0 0 24 24">
            <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" />
          </svg>
        `;
      } else {
        iframeContainer.classList.remove('visible');
        button.innerHTML = `
          <svg viewBox="0 0 24 24">
            <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.2L4 17.2V4H20V16Z" />
          </svg>
        `;
        setTimeout(() => {
          if (!isOpen) iframeContainer.style.display = 'none';
        }, 300);
      }
    };
    console.log("ServiceCloud Widget: Botão injetado com sucesso.");
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    injectWidget();
  } else {
    window.addEventListener('DOMContentLoaded', injectWidget);
  }
})();
