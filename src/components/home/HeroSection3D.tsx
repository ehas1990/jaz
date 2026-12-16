"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

const AUTOPLAY_INTERVAL_MS = 4500;
const SWIPE_THRESHOLD_PX = 40;

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "general-electronic",
    image: "/images/hero/generalelectronic.webp",
    alt: "General Electronics Collection",
  },
  {
    id: "kitchen",
    image: "/images/hero/kictchen.webp",
    alt: "Kitchen Appliances Collection",
  },
  {
    id: "smarter",
    image: "/images/hero/smarter.webp",
    alt: "Smarter Living Electronics",
  },
];

export function HeroSection3D() {
  const prefersReduced = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const goToSlide = useCallback((nextIndex: number) => {
    const total = HERO_SLIDES.length;
    setActiveSlide(((nextIndex % total) + total) % total);
  }, []);

  const goNext = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReduced) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPaused, prefersReduced, activeSlide]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    setIsPaused(true);
    didSwipeRef.current = false;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(false);
    const touch = e.changedTouches[0];
    if (!touch || !touchStartRef.current) return;

    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (didSwipeRef.current) {
      e.preventDefault();
      didSwipeRef.current = false;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Promotions Slider"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={handleKeyDown}
      className="relative w-full overflow-hidden bg-background"
    >
      <div className="container-electro py-3 sm:py-5 lg:py-6">
        <div
          dir="ltr"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full overflow-hidden rounded-xl sm:rounded-2xl lg:rounded-3xl border border-border/60 bg-surface shadow-[0_16px_44px_rgba(23,23,23,0.08)] touch-pan-y select-none"
        >
          <Link
            href="/shop"
            onClick={handleLinkClick}
            aria-label="Shop featured electronics"
            className="block w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <motion.div
              animate={{ x: `-${activeSlide * 100}%` }}
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              }
              className="flex w-full will-change-transform"
            >
              {HERO_SLIDES.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="relative aspect-[16/9] w-full shrink-0 overflow-hidden"
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, (max-width: 1440px) 95vw, 1360px"
                    draggable={false}
                    className="object-cover"
                  />
                </div>
              ))}
            </motion.div>
          </Link>

          {/* Small Modern Slider Indicators */}
          <div
            role="tablist"
            aria-label="Slide pagination"
            className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1.5 backdrop-blur-md"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    goToSlide(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-6 bg-white shadow-xs"
                      : "w-2 bg-white/55 hover:bg-white/85"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
