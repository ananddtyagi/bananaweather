"use client";

import { CityCard } from "./CityCard";
import { WeatherData } from "@/lib/types";
import { CITIES } from "@/lib/constants";

interface CitySelectorProps {
  selectedCity: string | null;
  weatherData: Record<string, WeatherData>;
  onSelectCity: (cityId: string) => void;
}

export function CitySelector({
  selectedCity,
  weatherData,
  onSelectCity,
}: CitySelectorProps) {
  return (
    <div className="w-full">
      <div className="flex gap-3 px-4 justify-center">
        {CITIES.map((city) => {
          const weather = weatherData[city.id];
          return (
            <CityCard
              key={city.id}
              city={city}
              weather={weather?.condition || "cloudy"}
              temperature={weather?.temperature || 0}
              isSelected={selectedCity === city.id}
              onClick={() => onSelectCity(city.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
