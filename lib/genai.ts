import { GoogleGenAI } from "@google/genai";
import { WeatherData } from "./types";
import { formatDateForDisplay } from "./utils";

const DEFAULT_API_KEY = process.env.GEMINI_API_KEY || "";

export function getAiClient(apiKey?: string) {
  const key = apiKey || DEFAULT_API_KEY;
  if (!key) {
    console.warn("No API Key provided for Gemini Client");
  }
  return new GoogleGenAI({ apiKey: key });
}

export function buildWeatherPrompt(city: string, weather: WeatherData): string {
  const dateStr = formatDateForDisplay(weather.date);
  const tempStr = `${Math.round(weather.temperature)}°C`;
  const timeOfDay = getTimeOfDay(weather.hour);

  return `Present a clear, 45° top-down isometric miniature 3D cartoon scene of ${city}, featuring its most iconic landmarks and architectural elements. Use soft, refined textures with realistic PBR materials and gentle, lifelike lighting and shadows. Integrate the current weather conditions directly into the city environment to create an immersive atmospheric mood.

Weather conditions: ${weather.description}. Time of day: ${timeOfDay} (${weather.hour}:00). Temperature: ${tempStr}.

Use a clean, minimalistic composition with a soft, solid-colored background.

At the top-center, place the title "${city}" in large bold text, a prominent weather icon beneath it, then the date (${dateStr} - small text) and temperature (${tempStr} - medium text).
All text must be centered with consistent spacing, and may subtly overlap the tops of the buildings.
Square 1080x1080 dimension.`;
}

function getTimeOfDay(hour: number): string {
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 20) return "evening";
  if (hour >= 20 && hour < 22) return "dusk";
  return "night";
}

export async function generateWeatherImage(
  city: string,
  weather: WeatherData,
  apiKey?: string
): Promise<Buffer> {
  const ai = getAiClient(apiKey);

  const prompt = buildWeatherPrompt(city, weather);

  console.log(`Generating image for: ${city} - ${weather.date} - ${weather.hour}:00`);

  const response = await ai.models.generateImages({
    model: "imagen-4.0-generate-001",
    prompt: prompt,
    config: {
      numberOfImages: 1,
      aspectRatio: "1:1",
    },
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    const imgBytes = response.generatedImages[0]?.image?.imageBytes;
    if (imgBytes) {
      return Buffer.from(imgBytes, "base64");
    }
  }

  throw new Error("No image generated");
}

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    const delay = baseDelay * Math.pow(2, 3 - retries);
    console.log(`Retrying in ${delay}ms... (${retries} attempts left)`);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, baseDelay);
  }
}
