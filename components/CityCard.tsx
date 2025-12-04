"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { City, WeatherCondition } from "@/lib/types";
import { WEATHER_ICONS, WEATHER_LABELS } from "@/lib/constants";

interface CityCardProps {
  city: City;
  weather: WeatherCondition;
  temperature: number;
  isSelected: boolean;
  onClick: () => void;
}

export function CityCard({
  city,
  weather,
  temperature,
  isSelected,
  onClick,
}: CityCardProps) {
  return (
    <motion.button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center
        px-4 py-3 rounded-xl min-w-[100px]
        border transition-all duration-200
        ${
          isSelected
            ? "bg-white/20 border-white/40 shadow-lg shadow-white/10 backdrop-blur-sm"
            : "bg-transparent border-white/10 hover:bg-white/10 hover:border-white/20"
        }
      `}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative w-8 h-8 mb-1">
        <Image
          src={WEATHER_ICONS[weather]}
          alt={WEATHER_LABELS[weather]}
          fill
          className="object-contain drop-shadow"
        />
      </div>
      <span className="font-medium text-sm text-white whitespace-nowrap drop-shadow">
        {city.displayName}
      </span>
      <span className="text-xs text-white/70 drop-shadow">
        {Math.round(temperature)}°C
      </span>
    </motion.button>
  );
}
