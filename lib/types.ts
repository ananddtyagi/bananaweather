export interface City {
  id: string;
  name: string;
  displayName: string;
  country: string;
  lat: number;
  lon: number;
}

export type WeatherCondition =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "snowy"
  | "stormy"
  | "foggy"
  | "partly_cloudy";

export interface WeatherData {
  city: string;
  date: string; // YYYY-MM-DD
  hour: number; // 0-23
  temperature: number; // Celsius
  condition: WeatherCondition;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

export interface GeneratedImage {
  city: string;
  date: string;
  hour: number;
  imagePath: string;
  weather: WeatherData;
}
