import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { Navbar } from '../src/components/layout/Navbar/Navbar.jsx';
import { Hero } from '../src/components/sections/Hero/Hero.jsx';
import { Chatbot } from '../src/components/sections/Chatbot/Chatbot.jsx';
import { Contact } from '../src/components/sections/Contact/Contact.jsx';
import { ChatProvider } from '../src/context/ChatContext.jsx';
import { ErrorBoundary } from '../src/components/common/ErrorBoundary/ErrorBoundary.jsx';
import App from '../src/App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('UI Components & Accessibility', () => {
  it('Navbar renders semantic toggle button with aria-expanded and Escape close', () => {
    render(<Navbar />);
    const toggle = screen.getByRole('button', { name: /navigation menu/i });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('Hero switches real service scope tabs cleanly without fake logos', () => {
    render(<Hero />);
    expect(screen.queryByText(/Google|Microsoft|NVIDIA|TESLA/i)).toBeNull();

    const nlpTab = screen.getByRole('tab', { name: /NLP Services/i });
    fireEvent.click(nlpTab);
    expect(nlpTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText(/Named entity recognition/i)).toBeTruthy();
  });

  it('Chatbot opens, sends message via API, and closes on Escape', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ success: true, reply: 'We provide CV and NLP annotation.' }),
    });

    Element.prototype.scrollIntoView = vi.fn();

    render(
      <ChatProvider>
        <Chatbot />
      </ChatProvider>
    );

    const openBtn = screen.getByRole('button', { name: /Open assistant chat/i });
    fireEvent.click(openBtn);
    expect(openBtn.getAttribute('aria-expanded')).toBe('true');

    const input = screen.getByLabelText(/Ask a question/i);
    fireEvent.change(input, { target: { value: 'What services do you offer?' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(screen.getByText('We provide CV and NLP annotation.')).toBeTruthy();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(openBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('Contact shows inline validation errors and submits cleanly via /api/contact', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        success: true,
        message: 'Inquiry saved successfully.',
        data: { id: 'abc', date: '2026-12-16T00:00:00Z', storageMode: 'file' },
      }),
    });

    render(<Contact />);

    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));
    expect(screen.getByText(/Full name must be between 2 and 120 characters/i)).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Kiran Reddy' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'kiran@example.com' } });
    fireEvent.change(screen.getByLabelText(/Project Details/i), {
      target: { value: 'Need Telugu audio transcription for 100 hours.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeTruthy();
      expect(screen.getByText(/Inquiry sent/i)).toBeTruthy();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('ErrorBoundary catches child rendering errors gracefully', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Render failure');
    };

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('Render failure')).toBeTruthy();
  });

  it('App renders full landmark layout and About exposes Play/Pause toggle', () => {
    render(<App />);
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Who We Are/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Our Core Services/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Industries We Serve/i })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Our Process/i })).toBeTruthy();

    const videoToggle = screen.getByRole('button', { name: /overview video/i });
    expect(videoToggle).toBeTruthy();
    fireEvent.click(videoToggle);
  });
});
