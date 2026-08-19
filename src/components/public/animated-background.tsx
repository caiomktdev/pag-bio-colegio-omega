"use client";

import { useEffect, useMemo, useRef } from "react";
import type { PageSettings } from "@/lib/types";

const SPEED = { slow: 28, normal: 16, fast: 9 };

export function AnimatedBackground({ settings }: { settings: PageSettings }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const intensity = settings.background_intensity / 100;
  const animIntensity = settings.animation_intensity / 100;
  const duration = SPEED[settings.animation_speed];

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 8) % 100}%`,
        top: `${(i * 23 + 11) % 100}%`,
        size: 3 + (i % 4),
        delay: (i % 7) * 0.6,
      })),
    []
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (media.matches) videoRef.current?.pause();
      else void videoRef.current?.play().catch(() => undefined);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!settings.parallax_enabled) return;
    const layer = layerRef.current;
    if (!layer) return;

    const onMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 14;
      const y = (event.clientY / window.innerHeight - 0.5) * 14;
      layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [settings.parallax_enabled]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/video/hero.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        style={{ opacity: 0.05 }}
      />

      <div
        className="absolute inset-[-10%] transition-transform duration-500 ease-out will-change-transform"
        ref={layerRef}
        style={{ opacity: 0.4 + intensity * 0.6 }}
      >
        <div
          className="absolute -top-28 left-[-8%] h-[28rem] w-[28rem] rounded-full blur-3xl"
          style={{
            background: settings.primary_color,
            opacity: 0.12 * intensity,
            animation: settings.background_animation
              ? `float-blob ${duration}s ease-in-out infinite`
              : undefined,
          }}
        />
        <div
          className="absolute top-[18%] right-[-10%] h-[26rem] w-[26rem] rounded-full blur-3xl"
          style={{
            background: "#FFD43B",
            opacity: 0.1 * intensity,
            animation: settings.background_animation
              ? `float-blob ${duration + 6}s ease-in-out infinite reverse`
              : undefined,
          }}
        />
        <div
          className="absolute bottom-[-8%] left-[30%] h-80 w-80 rounded-full blur-3xl"
          style={{
            background: settings.primary_color,
            opacity: 0.1 * intensity,
            animation: settings.background_animation
              ? `float-blob ${duration + 4}s ease-in-out infinite`
              : undefined,
          }}
        />

        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 1100" fill="none" preserveAspectRatio="xMidYMid slice">
          <path
            className={settings.background_animation ? "hero-trail" : undefined}
            d="M-80 180C180 40 360 320 620 210C880 100 1040 -20 1520 160"
            stroke={settings.primary_color}
            strokeWidth="1.6"
            opacity={0.22 * intensity}
          />
          <path
            className={settings.background_animation ? "hero-trail hero-trail-slow" : undefined}
            d="M-40 430C220 300 420 560 710 430C980 310 1180 250 1540 380"
            stroke={settings.primary_color}
            strokeWidth="1.4"
            opacity={0.16 * intensity}
          />
          <path
            className={settings.background_animation ? "hero-trail" : undefined}
            d="M-60 760C200 620 390 900 680 780C980 650 1160 560 1520 690"
            stroke={settings.primary_color}
            strokeWidth="1.5"
            opacity={0.14 * intensity}
          />
        </svg>
      </div>

      {settings.particles_enabled &&
        particles.map((particle) => (
          <span
            key={particle.id}
            className="absolute rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              background: settings.primary_color,
              opacity: 0.16 + animIntensity * 0.28,
              animation: settings.background_animation
                ? `drift ${8 + particle.delay}s ease-in-out infinite alternate`
                : undefined,
            }}
          />
        ))}
    </div>
  );
}
