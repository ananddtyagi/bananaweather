"use client";

import { CitySelector } from "@/components/CitySelector";
import { DatePicker } from "@/components/DatePicker";
import { WeatherBackground } from "@/components/WeatherBackground";
import { CITIES, WEATHER_LABELS } from "@/lib/constants";
import { WeatherData } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const SELECTED_DATE = "2025-12-02";

export default function Home() {
  const [selectedCity, setSelectedCity] = useState<string | null>("new-york");
  const [selectedHour, setSelectedHour] = useState(12);
  const [weatherData, setWeatherData] = useState<Record<string, WeatherData>>(
    {}
  );
  const [isLoading, setIsLoading] = useState(true);
  const [imageLoading, setImageLoading] = useState(true);

  // Load weather data for current selection
  const loadWeather = useCallback(async () => {
    setIsLoading(true);
    const data: Record<string, WeatherData> = {};

    for (const city of CITIES) {
      try {
        const response = await fetch(
          `/data/weather/${city.id}/${SELECTED_DATE}`
        );
        if (response.ok) {
          const dayData: WeatherData[] = await response.json();
          data[city.id] = dayData[selectedHour];
        }
      } catch (error) {
        console.error(`Failed to load weather for ${city.id}`, error);
      }
    }

    setWeatherData(data);
    setIsLoading(false);
  }, [selectedHour]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  useEffect(() => {
    setImageLoading(true);
  }, [selectedCity, selectedHour]);

  const currentWeather = selectedCity ? weatherData[selectedCity] : null;

  // Get image path
  const getImagePath = () => {
    if (!selectedCity) return null;
    const hourStr = String(selectedHour).padStart(2, "0");
    return `/weather-images/${selectedCity}/${SELECTED_DATE}/${hourStr}.png`;
  };

  const imagePath = getImagePath();

  return (
    <main className="h-screen w-screen relative overflow-hidden bg-gray-900">
      {/* Weather background animation */}
      <AnimatePresence mode="wait">
        <WeatherBackground condition={currentWeather?.condition || null} />
      </AnimatePresence>

      {/* Centered image container */}
      <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-8">
        <AnimatePresence mode="wait">
          {imagePath && (
            <motion.div
              key={imagePath}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: imageLoading ? 0 : 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="relative w-[85vw] h-[85vw] sm:w-[70vh] sm:h-[70vh] max-w-[600px] max-h-[600px] rounded-2xl overflow-hidden shadow-2xl mt-8 sm:mt-16"
            >
              <Image
                src={imagePath}
                alt="Weather visualization"
                fill
                className="object-cover"
                priority
                onLoad={() => setImageLoading(false)}
                onError={() => setImageLoading(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content overlay */}
      <div className="relative z-10 h-full flex flex-col">
        {/* Top bar with cities and time */}
        <div className="pt-4 pb-6 px-4">
          <CitySelector
            selectedCity={selectedCity}
            weatherData={weatherData}
            onSelectCity={setSelectedCity}
          />
          <div className="mt-3">
            <DatePicker
              selectedHour={selectedHour}
              onHourChange={setSelectedHour}
            />
          </div>
        </div>

        {/* Center content - empty state or loading */}
        <div className="flex-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <div className="w-10 h-10 border-3 border-white/30 border-t-blue-500 rounded-full animate-spin" />
                <p className="text-white/70">Loading...</p>
              </motion.div>
            ) : !selectedCity ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center"
              >
                <div className="text-6xl mb-4">🌍</div>
                <p className="text-white/80 text-lg drop-shadow-lg">
                  Select a city to view the weather
                </p>
              </motion.div>
            ) : imageLoading ? (
              <motion.div
                key="image-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <div className="w-10 h-10 border-3 border-white/30 border-t-blue-500 rounded-full animate-spin" />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Bottom info bar */}
        {selectedCity && currentWeather && !imageLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="pb-4 px-6 flex justify-between items-end"
          >
            <div>
              <p className="text-white/60 text-sm drop-shadow">December 1, 2025</p>
              <p className="text-white text-2xl font-semibold drop-shadow-lg">
                {WEATHER_LABELS[currentWeather.condition]}
              </p>
            </div>
            <div className="text-right">
              <p className="text-white text-4xl font-bold drop-shadow-lg">
                {Math.round(currentWeather.temperature)}°C
              </p>
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <div className="pb-3 text-center">
          <a
            href="https://x.com/ananddtyagi"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/40 text-xs hover:text-white/60 transition-colors"
          >
            Made by Anand
          </a>
        </div>
      </div>
    </main>
  );
}
