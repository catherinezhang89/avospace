import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY");
      return NextResponse.json({ error: "Server key missing" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Return ONLY valid JSON like:
      {
        "Food": number,
        "Funny": number,
        "Academics": number,
        "Fashion": number,
        "Pets": number
      }

      Text: "${text}"
    `;

    const result = await model.generateContent(prompt);
    let raw = result.response.text().trim();

    // Strip markdown fences if present
    raw = raw.replace(/```json|```/g, "").trim();

    let scores;
    try {
      scores = JSON.parse(raw);
    } catch {
      console.error("JSON parse failed. Raw model output:", raw);
      return NextResponse.json(
        { error: "Invalid JSON from Gemini", raw },
        { status: 500 }
      );
    }
    console.log(scores);
    return NextResponse.json({ scores });

  } catch (err) {
    console.error("Route crashed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
