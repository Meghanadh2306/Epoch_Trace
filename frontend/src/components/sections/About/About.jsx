import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { COMPANY_DATA } from '../../../data/company.data.js';
import { SectionHeader } from '../../common/SectionHeader/SectionHeader.jsx';
import { Button } from '../../common/Button/Button.jsx';
import aboutVideo from '../../../assets/runway-epochtrace-about-us-20260714-212134.mp4';

export const About = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideo(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '150px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!shouldLoadVideo || !video) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced && typeof video.play === 'function') {
      Promise.resolve(video.play())
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [shouldLoadVideo]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldLoadVideo) setShouldLoadVideo(true);

    if (video.paused) {
      Promise.resolve(video.play?.())
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      video.pause?.();
      setIsPlaying(false);
    }
  };

  return (
    <section className="section section-alt" id="about" ref={containerRef}>
      <div className="container about-layout">
        <div className="about-content">
          <SectionHeader label="About EpochTrace" title="Who We Are" align="left" />
          <p className="about-desc">{COMPANY_DATA.summary}</p>
          <p className="about-desc">{COMPANY_DATA.mission}</p>

          <div className="about-cta">
            <Button as="a" href="#services" variant="outline" size="md">
              <span>Explore capabilities</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="about-visual">
          <div className="video-frame">
            <video
              ref={videoRef}
              className="about-video-element"
              muted
              loop
              playsInline
              preload={shouldLoadVideo ? 'metadata' : 'none'}
              src={shouldLoadVideo ? aboutVideo : undefined}
              aria-label="EpochTrace company overview animation"
            />
            <button
              type="button"
              className="video-toggle-btn"
              onClick={togglePlayback}
              aria-label={isPlaying ? 'Pause overview video' : 'Play overview video'}
              aria-pressed={isPlaying}
            >
              {isPlaying ? (
                <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Play size={16} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
