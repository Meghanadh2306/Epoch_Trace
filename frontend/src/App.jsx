import React, { useState } from 'react';
import { ErrorBoundary } from './components/common/ErrorBoundary/ErrorBoundary.jsx';
import { ChatProvider } from './context/ChatContext.jsx';
import { Navbar } from './components/layout/Navbar/Navbar.jsx';
import { Footer } from './components/layout/Footer/Footer.jsx';
import { Hero } from './components/sections/Hero/Hero.jsx';
import { About } from './components/sections/About/About.jsx';
import { Services } from './components/sections/Services/Services.jsx';
import { Industries } from './components/sections/Industries/Industries.jsx';
import { Process } from './components/sections/Process/Process.jsx';
import { Contact } from './components/sections/Contact/Contact.jsx';
import { Chatbot } from './components/sections/Chatbot/Chatbot.jsx';

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ErrorBoundary>
      <ChatProvider>
        <div className="app-container">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar onDrawerChange={setMobileMenuOpen} />
          <main id="main-content">
            <Hero />
            <About />
            <Services />
            <Industries />
            <Process />
            <Contact />
          </main>
          <Footer />
          <Chatbot hiddenByMenu={mobileMenuOpen} />
        </div>
      </ChatProvider>
    </ErrorBoundary>
  );
}

export default App;
