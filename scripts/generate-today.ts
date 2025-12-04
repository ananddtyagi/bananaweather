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

// Just generate for today
const TODAY = "2025-12-02";
const DELAY_BETWEEN_REQUESTS = 3000; // 3 seconds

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
  console.log("=== GENERATING TODAY'S IMAGES ===");
  console.log(`Date: ${TODAY}`);
  console.log(`Cities: ${CITIES.map(c => c.name).join(", ")}`);
  console.log(`Total images: ${CITIES.length * 24}`);
  console.log("");

  const startTime = Date.now();
  let generated = 0;
  let failed = 0;

  for (const city of CITIES) {
    const dateDir = path.join(OUTPUT_DIR, city.id, TODAY);
    fs.mkdirSync(dateDir, { recursive: true });

    // Load weather data
    const weatherPath = path.join(DATA_DIR, city.id, `${TODAY}.json`);
    if (!fs.existsSync(weatherPath)) {
      console.error(`Weather data not found: ${weatherPath}`);
      continue;
    }

    const weatherData: WeatherData[] = JSON.parse(fs.readFileSync(weatherPath, "utf-8"));

    console.log(`\n=== ${city.name} ===`);

    for (let hour = 0; hour < 24; hour++) {
      const imagePath = path.join(dateDir, `${String(hour).padStart(2, "0")}.png`);

      if (fs.existsSync(imagePath)) {
        console.log(`  ${hour}:00 - skipped (exists)`);
        continue;
      }

      try {
        const weather = weatherData[hour];
        console.log(`  ${hour}:00 - generating (${weather.condition}, ${Math.round(weather.temperature)}°C)...`);

        const imageBuffer = await generateImage(city.name, weather);
        fs.writeFileSync(imagePath, imageBuffer);
        console.log(`  ${hour}:00 - saved!`);
        generated++;

        await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_REQUESTS));
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`  ${hour}:00 - FAILED: ${errorMessage}`);
        failed++;

        if (errorMessage.includes("429") || errorMessage.includes("quota")) {
          console.log("  Rate limited, waiting 30 seconds...");
          await new Promise((resolve) => setTimeout(resolve, 30000));
        }
      }
    }
  }

  const elapsed = Math.round((Date.now() - startTime) / 1000);
  console.log(`\n=== COMPLETE ===`);
  console.log(`Generated: ${generated}`);
  console.log(`Failed: ${failed}`);
  console.log(`Time: ${elapsed}s`);
}

main().catch(console.error);
