import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { chatApi } from '../api/chatApi.js';
import { ChatContext } from './chatContextDef.js';

const INITIAL_MESSAGE = {
  id: 'init-msg',
  role: 'bot',
  text: 'Welcome to EpochTrace. Ask about our annotation services, supported languages, or project workflow.',
};

export const ChatProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const sendMessage = useCallback(async (rawText) => {
    const trimmed = rawText?.trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const data = await chatApi.sendMessage(trimmed, controller.signal);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: data.reply || 'Response received.',
        },
      ]);
    } catch (err) {
      if (err?.name === 'AbortError' || err?.code === 'ABORTED') return;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'bot',
          isError: true,
          text: err?.message || 'Unable to reach the assistant right now. Please use the contact form.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const value = useMemo(
    () => ({
      isOpen,
      messages,
      isLoading,
      toggleChat,
      closeChat,
      sendMessage,
    }),
    [isOpen, messages, isLoading, toggleChat, closeChat, sendMessage]
  );

  return <ChatContext value={value}>{children}</ChatContext>;
};
