import React, { useState, useEffect, useRef } from 'react';
import { Settings, Send, Bot, User, Key, X, Plus, MessageSquare, ExternalLink } from 'lucide-react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am your AI assistant. Please configure your OpenAI API key in settings to start chatting.' }
  ]);
  const [input, setInput] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const savedKey = localStorage.getItem('chatgpt_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    } else {
      setShowSettings(true);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSaveKey = (e) => {
    e.preventDefault();
    localStorage.setItem('chatgpt_api_key', apiKey.trim());
    setShowSettings(false);
  };

  const handleNewChat = () => {
    setMessages([
      { role: 'assistant', text: 'Started a new conversation thread. How can I help you today?' }
    ]);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    const userMessage = input.trim();
    setInput('');
    
    setMessages((prev) => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const apiMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.text
      }));
      apiMessages.push({ role: 'user', content: userMessage });

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: apiMessages,
          temperature: 0.7
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to fetch response.');
      }

      const aiResponse = data.choices[0].message.content;
      setMessages((prev) => [...prev, { role: 'assistant', text: aiResponse }]);

    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `⚠️ Error: ${error.message}. Please verify your API key configs.` }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chatgpt-layout">
      {/* Sidebar Dashboard */}
      <aside className="sidebar">
        <button className="new-chat-btn" onClick={handleNewChat}>
          <Plus size={18} />
          <span>New chat</span>
        </button>

        <div className="history-section">
          <div className="history-label">Recent Chats</div>
          <div className="history-item active">
            <MessageSquare size={16} />
            <span>Current Conversation</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-action-btn" onClick={() => setShowSettings(true)}>
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Chat Frame */}
      <main className="main-content">
        {/* Top Floating bar */}
        <header className="top-nav">
          <div className="model-selector">
            <span>ChatGPT</span>
            <span className="model-badge">gpt-4o-mini</span>
          </div>
        </header>

        {/* Messaging Interface */}
        <div className="chat-container">
          {messages.map((msg, index) => (
            <div key={index} className={`message-wrapper ${msg.role === 'user' ? 'user-wrapper' : 'assistant-wrapper'}`}>
              <div className="message-content-inner">
                <div className={`avatar-icon ${msg.role === 'user' ? 'user-avatar' : 'assistant-avatar'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className="message-text">
                  <div className="sender-name">{msg.role === 'user' ? 'You' : 'ChatGPT'}</div>
                  <p>{msg.text}</p>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="message-wrapper assistant-wrapper">
              <div className="message-content-inner">
                <div className="avatar-icon assistant-avatar"><Bot size={16} /></div>
                <div className="message-text">
                  <div className="sender-name">ChatGPT</div>
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Dock */}
        <footer className="input-dock">
          <form className="input-box-wrapper" onSubmit={handleSendMessage}>
            <textarea
              rows="1"
              placeholder="Message ChatGPT..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              disabled={isLoading}
            />
            <button type="submit" className="send-action-btn" disabled={!input.trim() || isLoading}>
              <Send size={16} />
            </button>
          </form>
          <div className="disclaimer-text">
            ChatGPT can make mistakes. Consider checking important information.
          </div>
        </footer>
      </main>

      {/* Modern Modal UI */}
      {showSettings && (
        <div className="modal-backdrop">
          <div className="modal-pane">
            <div className="modal-pane-header">
              <h3>Settings</h3>
              <button className="icon-close" onClick={() => setShowSettings(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveKey} className="modal-pane-body">
              <label>OpenAI API Key</label>
              <input
                type="password"
                placeholder="sk-proj-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
              <p className="helper-txt">
                Your secret key stays cached strictly on your local browser engine environment variables.
              </p>
              <div className="modal-pane-footer">
                <button type="button" className="action-cancel" onClick={() => setShowSettings(false)}>Cancel</button>
                <button type="submit" className="action-save">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;