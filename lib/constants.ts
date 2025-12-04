import { City, WeatherCondition } from "./types";

export const CITIES: City[] = [
  {
    id: "new-york",
    name: "New York",
    displayName: "New York",
    country: "US",
    lat: 40.7128,
    lon: -74.006,
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    displayName: "San Francisco",
    country: "US",
    lat: 37.7749,
    lon: -122.4194,
  },
  {
    id: "seattle",
    name: "Seattle",
    displayName: "Seattle",
    country: "US",
    lat: 47.6062,
    lon: -122.3321,
  },
];

export const WEATHER_ICONS: Record<WeatherCondition, string> = {
  sunny: "/icons/sunny.svg",
  cloudy: "/icons/cloudy.svg",
  rainy: "/icons/rainy.svg",
  snowy: "/icons/snowy.svg",
  stormy: "/icons/stormy.svg",
  foggy: "/icons/foggy.svg",
  partly_cloudy: "/icons/partly_cloudy.svg",
};

export const WEATHER_LABELS: Record<WeatherCondition, string> = {
  sunny: "Sunny",
  cloudy: "Cloudy",
  rainy: "Rainy",
  snowy: "Snowy",
  stormy: "Stormy",
  foggy: "Foggy",
  partly_cloudy: "Partly Cloudy",
};

export const DECEMBER_2025_DAYS = 30;
export const HOURS_PER_DAY = 24;

// Weather patterns for December by city (for simulation)
export const CITY_WEATHER_PATTERNS: Record<string, WeatherCondition[]> = {
  "new-york": ["cloudy", "snowy", "partly_cloudy", "cloudy", "snowy"],
  "san-francisco": ["foggy", "cloudy", "partly_cloudy", "rainy", "sunny"],
  "seattle": ["rainy", "cloudy", "rainy", "foggy", "partly_cloudy"],
};

// Base temperatures for December (Celsius)
export const CITY_BASE_TEMPS: Record<string, number> = {
  "new-york": 2,
  "san-francisco": 12,
  "seattle": 6,
};
