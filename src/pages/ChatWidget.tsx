import { useState } from "react";
import { Send, User, Bot, Loader2 } from "lucide-react";

const ChatWidget = () => {
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Olá! Como posso ajudar você hoje?' }
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    
    const userMsg = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Simulando uma resposta automática
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: `Obrigado pelo seu contato! No momento estamos em fase de testes. Em breve a empresa Studio On Design entrará em contato.` 
      }]);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="bg-primary p-4 text-white flex items-center gap-3 shadow-md">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
          S
        </div>
        <div>
          <h3 className="font-bold text-lg leading-tight">Studio On Design</h3>
          <p className="text-xs text-white/80">Online agora</p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-2xl text-sm shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
              }`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input area */}
      <div className="p-4 bg-white border-t border-gray-100 flex gap-2 items-center">
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Digite sua mensagem..." 
          className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button 
          onClick={handleSendMessage}
          className="bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors shadow-sm"
        >
          <Send size={18} />
        </button>
      </div>
      
      {/* Footer */}
      <div className="py-2 text-center bg-gray-50">
        <p className="text-[10px] text-gray-400">Powered by ServiceCloud</p>
      </div>
    </div>
  );
};

export default ChatWidget;
