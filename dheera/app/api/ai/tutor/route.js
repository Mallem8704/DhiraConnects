// DHEERA Next.js API Route for AI Tutor
// File: dheera/app/api/ai/tutor/route.js

import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { prompt } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 400 });
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const systemPrompt = "You are DHEERA, an interactive, friendly AI Tutor for Indian college students. Answer clearly using markdown formatting for headers, bullet points, and code snippets where appropriate. Maintain an encouraging academic tone.";

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: `${systemPrompt}\n\nUser Question: ${prompt}` }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `Gemini API error: ${errorText}` }, { status: 502 });
    }

    const data = await response.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I was unable to formulate a response.";

    // We can simulate streaming by sending the full response text directly, 
    // or standard response if client reads it. To support streaming easily on clients,
    // we can return it as a simple text stream or single payload.
    // Here we return a simple response readable by reader.read().
    return new Response(aiText, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
