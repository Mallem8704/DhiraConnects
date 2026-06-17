// Next.js Route Handler for DhiraConnect Chat Summarization
// File: dhiraconnect-web/app/api/ai/summarize/route.ts

import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 400 });
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json({ summary: "No discussion history available to summarize." });
    }

    const chatLog = messages.join('\n');
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const systemPrompt = "Analyze the following discussion log of a student channel. Output a brief, bulleted markdown summary containing the main discussion topics, resources shared, and any action items. Keep it concise (maximum 4-5 bullet points). Do not output other text.";

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: `${systemPrompt}\n\nChat Logs:\n${chatLog}` }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to query Gemini API" }, { status: 502 });
    }

    const data = await response.json();
    const summaryText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to generate summary.";

    return NextResponse.json({ summary: summaryText });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
