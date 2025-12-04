"use client";

import { motion } from "framer-motion";
import { WeatherCondition } from "@/lib/types";

interface WeatherBackgroundProps {
  condition: WeatherCondition | null;
}

// Rain drops animation
function RainEffect() {
  const drops = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 0.5 + Math.random() * 0.5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {drops.map((drop) => (
        <motion.div
          key={drop.id}
          className="absolute w-0.5 h-6 bg-gradient-to-b from-transparent via-blue-300/40 to-blue-400/60 rounded-full"
          style={{ left: `${drop.left}%` }}
          initial={{ top: "-5%", opacity: 0 }}
          animate={{ top: "105%", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: drop.duration,
            delay: drop.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

// Snow particles animation
function SnowEffect() {
  const flakes = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    duration: 3 + Math.random() * 2,
    size: 4 + Math.random() * 6,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {flakes.map((flake) => (
        <motion.div
          key={flake.id}
          className="absolute rounded-full bg-white/60"
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
          }}
          initial={{ top: "-5%", opacity: 0 }}
          animate={{
            top: "105%",
            opacity: [0, 1, 1, 0],
            x: [0, 20, -20, 0],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

// Floating clouds animation
function CloudEffect() {
  const clouds = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    top: 10 + Math.random() * 30,
    delay: i * 2,
    duration: 20 + Math.random() * 10,
    scale: 0.8 + Math.random() * 0.6,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {clouds.map((cloud) => (
        <motion.div
          key={cloud.id}
          className="absolute"
          style={{ top: `${cloud.top}%` }}
          initial={{ left: "-20%", opacity: 0 }}
          animate={{ left: "120%", opacity: [0, 0.4, 0.4, 0] }}
          transition={{
            duration: cloud.duration,
            delay: cloud.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <svg
            viewBox="0 0 100 50"
            className="w-32 h-16 fill-white/30"
            style={{ transform: `scale(${cloud.scale})` }}
          >
            <ellipse cx="30" cy="35" rx="25" ry="15" />
            <ellipse cx="55" cy="30" rx="30" ry="20" />
            <ellipse cx="75" cy="35" rx="20" ry="12" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

// Sunny warm glow effect
function SunEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Warm gradient overlay */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-yellow-400/20 via-orange-300/10 to-transparent"
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating light particles */}
      {Array.from({ length: 15 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-yellow-200/40"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 60}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Sun glow in corner */}
      <motion.div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,220,100,0.4) 0%, rgba(255,180,50,0.2) 40%, transparent 70%)",
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.6, 0.8, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

// Storm/lightning effect
function StormEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <RainEffect />
      <motion.div
        className="absolute inset-0 bg-white/0"
        animate={{
          backgroundColor: [
            "rgba(255,255,255,0)",
            "rgba(255,255,255,0)",
            "rgba(255,255,255,0.3)",
            "rgba(255,255,255,0)",
          ]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          times: [0, 0.7, 0.75, 0.8],
        }}
      />
    </div>
  );
}

// Fog/mist effect - soft floating particles
function FogEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Soft misty overlay */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-gray-400/20 via-gray-300/15 to-gray-500/20"
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating mist particles */}
      {Array.from({ length: 20 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/20 blur-sm"
          style={{
            width: 40 + Math.random() * 60,
            height: 40 + Math.random() * 60,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 10, 0],
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            delay: Math.random() * 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export function WeatherBackground({ condition }: WeatherBackgroundProps) {
  if (!condition) return null;

  const effects: Record<WeatherCondition, React.ReactNode> = {
    sunny: <SunEffect />,
    cloudy: <CloudEffect />,
    partly_cloudy: <CloudEffect />,
    rainy: <RainEffect />,
    snowy: <SnowEffect />,
    stormy: <StormEffect />,
    foggy: <FogEffect />,
  };

  return (
    <motion.div
      key={condition}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="absolute inset-0 z-0"
    >
      {effects[condition]}
    </motion.div>
  );
}
