"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import { City, WeatherData } from "@/lib/types";
import { WEATHER_LABELS } from "@/lib/constants";
import { Droplets, Wind } from "lucide-react";

interface WeatherDisplayProps {
  city: City;
  weather: WeatherData;
  date: string;
  hour: number;
}

export function WeatherDisplay({
  city,
  weather,
  date,
  hour,
}: WeatherDisplayProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const imagePath = `/weather-images/${city.id}/${date}/${String(hour).padStart(2, "0")}.png`;

  // Reset states when image changes
  const imageKey = `${city.id}-${date}-${hour}`;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={imageKey}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative w-full max-w-2xl mx-auto"
      >
        {/* Main image container */}
        <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl bg-gray-100 dark:bg-gray-800">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 border-3 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Loading visualization...
                </span>
              </div>
            </div>
          )}

          {hasError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
              <div className="text-6xl mb-4">🌤️</div>
              <p className="text-gray-600 dark:text-gray-400 text-center px-4">
                Image not yet generated
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                Run the generation script to create this image
              </p>
            </div>
          ) : (
            <Image
              key={imageKey}
              src={imagePath}
              alt={`${city.name} weather visualization for ${date} at ${hour}:00`}
              fill
              className={`object-cover transition-opacity duration-500 ${
                isLoading ? "opacity-0" : "opacity-100"
              }`}
              onLoad={() => {
                setIsLoading(false);
                setHasError(false);
              }}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
              priority
            />
          )}

          {/* Weather info overlay - only show when image is loaded */}
          {!isLoading && !hasError && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent p-6"
            >
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-white text-lg font-medium">
                    {WEATHER_LABELS[weather.condition]}
                  </p>
                  <p className="text-white/80 text-sm">{weather.description}</p>
                </div>
                <div className="flex gap-4 text-white/80 text-sm">
                  <div className="flex items-center gap-1">
                    <Droplets className="w-4 h-4" />
                    <span>{weather.humidity}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind className="w-4 h-4" />
                    <span>{weather.windSpeed} km/h</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Temperature badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute -top-3 -right-3 bg-white dark:bg-gray-800 rounded-full px-4 py-2 shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {Math.round(weather.temperature)}°C
          </span>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
