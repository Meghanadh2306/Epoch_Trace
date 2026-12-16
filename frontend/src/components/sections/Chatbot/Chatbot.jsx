import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot } from 'lucide-react';
import { useChat } from '../../../hooks/useChat.js';

export const Chatbot = ({ hiddenByMenu = false }) => {
  const { isOpen, messages, isLoading, toggleChat, closeChat, sendMessage } = useChat();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      inputRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      fabRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeChat();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeChat]);

  useEffect(() => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    messagesEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    sendMessage(text);
  };

  return (
    <div className="chatbot-container">
      <div
        role="dialog"
        aria-modal="false"
        aria-label="EpochTrace Assistant"
        aria-hidden={!isOpen}
        className={`chatbot-window ${isOpen ? 'open' : ''}`}
      >
        <div className="chatbot-header">
          <div className="chatbot-header-info">
            <span className="bot-icon-box" aria-hidden="true">
              <Bot size={18} strokeWidth={1.5} />
            </span>
            <div>
              <h2 className="bot-title">EpochTrace Assistant</h2>
              <span className="online-status">Online</span>
            </div>
          </div>
          <button
            type="button"
            onClick={closeChat}
            className="close-btn"
            aria-label="Close assistant"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="chatbot-messages" role="log" aria-live="polite" aria-label="Chat transcript">
          {messages.map((msg) => (
            <div key={msg.id} className={`message-wrapper ${msg.role}`}>
              <div className={`message-bubble ${msg.isError ? 'message-error' : ''}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message-wrapper bot">
              <div className="message-bubble message-loading">Thinking...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="chatbot-input-form">
          <label htmlFor="chatbot-input" className="sr-only">
            Ask a question
          </label>
          <input
            id="chatbot-input"
            ref={inputRef}
            type="text"
            placeholder="Ask a question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send message"
            className="chatbot-send-btn"
          >
            <Send size={16} strokeWidth={1.5} />
          </button>
        </form>
      </div>

      <button
        ref={fabRef}
        type="button"
        className={`chatbot-fab ${isOpen || hiddenByMenu ? 'hidden' : ''}`}
        onClick={toggleChat}
        aria-label="Open assistant chat"
        aria-expanded={isOpen}
      >
        <MessageSquare size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
};
