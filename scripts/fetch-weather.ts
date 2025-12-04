import * as fs from "fs";
import * as path from "path";
import {
  CITIES,
  DECEMBER_2025_DAYS,
  HOURS_PER_DAY,
  CITY_WEATHER_PATTERNS,
  CITY_BASE_TEMPS,
} from "../lib/constants";
import { WeatherData, WeatherCondition, City } from "../lib/types";

const DATA_DIR = path.join(process.cwd(), "data", "weather");

const CONDITION_DESCRIPTIONS: Record<WeatherCondition, string[]> = {
  sunny: ["Clear skies", "Bright sunshine", "Clear and sunny"],
  cloudy: ["Overcast", "Heavy cloud cover", "Cloudy skies"],
  rainy: ["Light rain", "Rainfall", "Rainy conditions"],
  snowy: ["Snowfall", "Light snow", "Snow showers"],
  stormy: ["Thunderstorms", "Heavy storms", "Stormy weather"],
  foggy: ["Dense fog", "Foggy conditions", "Misty"],
  partly_cloudy: ["Partly cloudy", "Some clouds", "Scattered clouds"],
};

function getRandomDescription(condition: WeatherCondition): string {
  const descriptions = CONDITION_DESCRIPTIONS[condition];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

function generateWeatherForHour(
  city: City,
  date: string,
  hour: number
): WeatherData {
  const patterns = CITY_WEATHER_PATTERNS[city.id] || ["cloudy"];
  const dayOfMonth = parseInt(date.split("-")[2]);

  // Vary condition based on day and hour
  const conditionIndex = (dayOfMonth + Math.floor(hour / 6)) % patterns.length;
  const condition = patterns[conditionIndex];

  // Temperature varies by city base temp, time of day, and some randomness
  const baseTemp = CITY_BASE_TEMPS[city.id] || 15;
  // Temperature peaks around 2 PM (hour 14)
  const hourVariation = Math.sin(((hour - 6) * Math.PI) / 12) * 5;
  // Add some daily variation
  const dailyVariation = Math.sin((dayOfMonth * Math.PI) / 15) * 3;
  // Add randomness
  const randomVariation = Math.random() * 4 - 2;

  const temperature =
    baseTemp + hourVariation + dailyVariation + randomVariation;

  // Humidity varies with weather condition
  const baseHumidity: Record<WeatherCondition, number> = {
    sunny: 40,
    cloudy: 60,
    rainy: 85,
    snowy: 75,
    stormy: 90,
    foggy: 95,
    partly_cloudy: 50,
  };

  const humidity = Math.round(
    baseHumidity[condition] + Math.random() * 15 - 7.5
  );
  const windSpeed = Math.round(5 + Math.random() * 20);

  return {
    city: city.name,
    date,
    hour,
    temperature: Math.round(temperature * 10) / 10,
    condition,
    description: getRandomDescription(condition),
    humidity: Math.min(100, Math.max(20, humidity)),
    windSpeed,
    icon: condition,
  };
}

function generateWeatherForCity(city: City): void {
  const cityDir = path.join(DATA_DIR, city.id);
  fs.mkdirSync(cityDir, { recursive: true });

  for (let day = 1; day <= DECEMBER_2025_DAYS; day++) {
    const date = `2025-12-${String(day).padStart(2, "0")}`;
    const dayWeather: WeatherData[] = [];

    for (let hour = 0; hour < HOURS_PER_DAY; hour++) {
      const weather = generateWeatherForHour(city, date, hour);
      dayWeather.push(weather);
    }

    const filePath = path.join(cityDir, `${date}.json`);
    fs.writeFileSync(filePath, JSON.stringify(dayWeather, null, 2));
    console.log(`Generated weather for ${city.name} - ${date}`);
  }
}

async function main() {
  console.log("Starting weather data generation...\n");
  console.log(`Output directory: ${DATA_DIR}`);
  console.log(`Cities: ${CITIES.length}`);
  console.log(`Days: ${DECEMBER_2025_DAYS}`);
  console.log(`Hours per day: ${HOURS_PER_DAY}`);
  console.log(
    `Total data points: ${CITIES.length * DECEMBER_2025_DAYS * HOURS_PER_DAY}\n`
  );

  fs.mkdirSync(DATA_DIR, { recursive: true });

  for (const city of CITIES) {
    console.log(`\n=== Processing ${city.name} ===`);
    generateWeatherForCity(city);
  }

  console.log("\n=== Weather data generation complete! ===");
}

main().catch(console.error);
