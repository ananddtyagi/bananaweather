import { NextRequest, NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cityId: string; date: string }> }
) {
  const { cityId, date } = await params;

  const filePath = path.join(
    process.cwd(),
    "data",
    "weather",
    cityId,
    `${date}.json`
  );

  try {
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "Weather data not found" },
        { status: 404 }
      );
    }

    const data = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error("Error reading weather data:", error);
    return NextResponse.json(
      { error: "Failed to load weather data" },
      { status: 500 }
    );
  }
}
