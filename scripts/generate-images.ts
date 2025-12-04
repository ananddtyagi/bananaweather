import * as fs from "fs";
import * as path from "path";
import { GoogleGenAI } from "@google/genai";
import {
  CITIES,
  DECEMBER_2025_DAYS,
  HOURS_PER_DAY,
} from "../lib/constants";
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
  console.error("Please add your API key to .env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const OUTPUT_DIR = path.join(process.cwd(), "public", "weather-images");
const DATA_DIR = path.join(process.cwd(), "data", "weather");

// Rate limiting: Imagen has limits, use 6 second delay
const DELAY_BETWEEN_REQUESTS = 6000;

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

async function processCity(cityId: string, cityName: string): Promise<void> {
  const cityOutputDir = path.join(OUTPUT_DIR, cityId);

  for (let day = 1; day <= DECEMBER_2025_DAYS; day++) {
    const date = `2025-12-${String(day).padStart(2, "0")}`;
    const dateDir = path.join(cityOutputDir, date);
    fs.mkdirSync(dateDir, { recursive: true });

    // Load weather data for this day
    const weatherPath = path.join(DATA_DIR, cityId, `${date}.json`);
    if (!fs.existsSync(weatherPath)) {
      console.error(`Weather data not found: ${weatherPath}`);
      console.error("Run 'npx tsx scripts/fetch-weather.ts' first");
      continue;
    }

    const weatherData: WeatherData[] = JSON.parse(
      fs.readFileSync(weatherPath, "utf-8")
    );

    for (let hour = 0; hour < HOURS_PER_DAY; hour++) {
      const imagePath = path.join(dateDir, `${String(hour).padStart(2, "0")}.png`);

      // Skip if already generated
      if (fs.existsSync(imagePath)) {
        console.log(`Skipping ${cityName}/${date}/${hour}:00 - already exists`);
        continue;
      }

      try {
        console.log(`Generating: ${cityName} - ${date} - ${hour}:00`);
        const weather = weatherData[hour];
        const imageBuffer = await generateImage(cityName, weather);
        fs.writeFileSync(imagePath, imageBuffer);
        console.log(`  Saved: ${imagePath}`);

        // Rate limiting delay
        await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_REQUESTS));
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`  Failed: ${errorMessage}`);

        // If rate limited, wait longer
        if (errorMessage.includes("429") || errorMessage.includes("quota")) {
          console.log("  Rate limited, waiting 60 seconds...");
          await new Promise((resolve) => setTimeout(resolve, 60000));
        }
      }
    }
  }
}

async function main() {
  console.log("Starting image generation...\n");
  console.log(`Output directory: ${OUTPUT_DIR}`);
  console.log(`Total images to generate: ${CITIES.length * DECEMBER_2025_DAYS * HOURS_PER_DAY}`);
  console.log(`Estimated time: ~${Math.round((CITIES.length * DECEMBER_2025_DAYS * HOURS_PER_DAY * DELAY_BETWEEN_REQUESTS) / 3600000)} hours\n`);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // Track progress
  const startTime = Date.now();
  let totalGenerated = 0;

  for (const city of CITIES) {
    console.log(`\n=== Processing ${city.name} ===`);
    await processCity(city.id, city.name);
    totalGenerated++;

    const elapsed = (Date.now() - startTime) / 1000;
    console.log(`Progress: ${totalGenerated}/${CITIES.length} cities, ${Math.round(elapsed)}s elapsed`);
  }

  console.log("\n=== Generation Complete ===");
  console.log(`Total time: ${Math.round((Date.now() - startTime) / 60000)} minutes`);
}

main().catch(console.error);
