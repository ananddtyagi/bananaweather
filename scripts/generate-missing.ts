import * as fs from "fs";
import * as path from "path";
import { GoogleGenAI } from "@google/genai";
import { CITIES } from "../lib/constants";
import { WeatherData } from "../lib/types";
import { buildWeatherPrompt } from "../lib/genai";

// Load environment variables from .env.local
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, "utf-8");
  envConfig.split("\n").forEach((line) => {
    const [key, ...valueParts] = line.split("=");
    if (key && valueParts.length > 0) {
      const value = valueParts.join("=").trim().replace(/^["']|["']$/g, "");
      if (value && !key.startsWith("#")) {
        process.env[key.trim()] = value;
      }
    }
  });
}

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error("Error: GEMINI_API_KEY not found in .env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const OUTPUT_DIR = path.join(process.cwd(), "public", "weather-images");
const DATA_DIR = path.join(process.cwd(), "data", "weather");
const TODAY = "2025-12-02";

// Only generate these specific missing images
const MISSING = [
  { cityId: "seattle", hour: 12 },
];

async function generateImage(city: string, weather: WeatherData): Promise<Buffer> {
  const prompt = buildWeatherPrompt(city, weather);

  const response = await ai.models.generateImages({
    model: "imagen-4.0-generate-001",
    prompt: prompt,
    config: {
      numberOfImages: 1,
      aspectRatio: "1:1",
    },
  });

  if (response.generatedImages?.[0]?.image?.imageBytes) {
    return Buffer.from(response.generatedImages[0].image.imageBytes, "base64");
  }

  throw new Error("No image generated");
}

async function main() {
  console.log("=== GENERATING MISSING IMAGES ===\n");

  for (const { cityId, hour } of MISSING) {
    const city = CITIES.find(c => c.id === cityId);
    if (!city) {
      console.error(`City not found: ${cityId}`);
      continue;
    }

    const dateDir = path.join(OUTPUT_DIR, cityId, TODAY);
    const imagePath = path.join(dateDir, `${String(hour).padStart(2, "0")}.png`);

    if (fs.existsSync(imagePath)) {
      console.log(`${city.name} ${hour}:00 - already exists, skipping`);
      continue;
    }

    // Load weather data
    const weatherPath = path.join(DATA_DIR, cityId, `${TODAY}.json`);
    if (!fs.existsSync(weatherPath)) {
      console.error(`Weather data not found: ${weatherPath}`);
      continue;
    }

    const weatherData: WeatherData[] = JSON.parse(fs.readFileSync(weatherPath, "utf-8"));
    const weather = weatherData[hour];

    try {
      console.log(`${city.name} ${hour}:00 - generating (${weather.condition}, ${Math.round(weather.temperature)}°C)...`);
      const imageBuffer = await generateImage(city.name, weather);
      fs.writeFileSync(imagePath, imageBuffer);
      console.log(`${city.name} ${hour}:00 - saved!\n`);

      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`${city.name} ${hour}:00 - FAILED: ${errorMessage}\n`);
    }
  }

  console.log("=== DONE ===");
}

main().catch(console.error);
