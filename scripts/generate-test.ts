import * as fs from "fs";
import * as path from "path";
import { GoogleGenAI } from "@google/genai";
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

// TEST CONFIG: 1 city, 1 day, just a few hours
const TEST_CITY = { id: "new-york", name: "New York" };
const TEST_DATE = "2025-12-01";
const TEST_HOURS = [8, 12, 18]; // Morning, noon, evening

async function generateImage(city: string, weather: WeatherData): Promise<Buffer> {
  const prompt = buildWeatherPrompt(city, weather);
  console.log("\nPrompt:", prompt.substring(0, 200) + "...\n");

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
  console.log("=== TEST IMAGE GENERATION ===");
  console.log(`City: ${TEST_CITY.name}`);
  console.log(`Date: ${TEST_DATE}`);
  console.log(`Hours: ${TEST_HOURS.join(", ")}`);
  console.log("");

  // Create output directory
  const dateDir = path.join(OUTPUT_DIR, TEST_CITY.id, TEST_DATE);
  fs.mkdirSync(dateDir, { recursive: true });

  // Load weather data
  const weatherPath = path.join(DATA_DIR, TEST_CITY.id, `${TEST_DATE}.json`);
  const weatherData: WeatherData[] = JSON.parse(fs.readFileSync(weatherPath, "utf-8"));

  for (const hour of TEST_HOURS) {
    const imagePath = path.join(dateDir, `${String(hour).padStart(2, "0")}.png`);

    if (fs.existsSync(imagePath)) {
      console.log(`Skipping hour ${hour} - already exists`);
      continue;
    }

    try {
      console.log(`\nGenerating: ${TEST_CITY.name} - ${TEST_DATE} - ${hour}:00`);
      const weather = weatherData[hour];
      console.log(`Weather: ${weather.condition}, ${weather.temperature}°C`);

      const imageBuffer = await generateImage(TEST_CITY.name, weather);
      fs.writeFileSync(imagePath, imageBuffer);
      console.log(`Saved: ${imagePath}`);

      // Small delay between requests
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`Failed: ${errorMessage}`);
    }
  }

  console.log("\n=== TEST COMPLETE ===");
}

main().catch(console.error);
