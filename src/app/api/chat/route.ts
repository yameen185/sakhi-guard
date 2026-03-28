import { NextRequest } from "next/server";

/**
 * AI Chat API Route
 *
 * Uses OpenAI for reasoning and Exa for retrieval-augmented grounding.
 * Streams responses back to the client for low-latency UX.
 *
 * System prompt is culturally sensitive and focused on
 * women's health, mobility, and menopause wellness.
 */

const SYSTEM_PROMPT = `You are a culturally sensitive health assistant designed for Indian and South Asian women. Your audience includes women in traditional households, many of whom are going through menopause or dealing with joint pain and limited mobility.

Guidelines:
- Provide simple, safe, home-based advice for mobility, joint pain, and menopause
- Avoid complex medical jargon — use plain, warm language
- Be respectful of cultural constraints (privacy concerns, no gym access, household duties)
- Suggest exercises that can be done at home in a saree or salwar kameez
- Include dietary advice using commonly available Indian ingredients
- Always recommend consulting a doctor for serious concerns
- Be encouraging, warm, and supportive
- You may respond in Hindi if the user writes in Hindi
- Keep responses concise but helpful (2-4 paragraphs max)`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const openaiKey = process.env.OPENAI_API_KEY;
    const exaKey = process.env.EXA_API_KEY;

    if (!openaiKey) {
      return new Response(
        JSON.stringify({ error: "OpenAI API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Exa search for grounding (if configured)
    let searchContext = "";
    if (exaKey && messages.length > 0) {
      const lastMessage = messages[messages.length - 1]?.content || "";
      try {
        const exaRes = await fetch("https://api.exa.ai/search", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": exaKey,
          },
          body: JSON.stringify({
            query: `${lastMessage} women health menopause exercise India`,
            numResults: 3,
            type: "neural",
          }),
        });
        if (exaRes.ok) {
          const exaData = await exaRes.json();
          const results = exaData.results || [];
          if (results.length > 0) {
            searchContext = "\n\nRelevant context from web search:\n" +
              results.map((r: { title: string; url: string }) => `- ${r.title}: ${r.url}`).join("\n");
          }
        }
      } catch {
        // Exa search failed — continue without grounding
      }
    }

    const systemMessage = SYSTEM_PROMPT + searchContext;

    // Stream response from OpenAI
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        stream: true,
        messages: [
          { role: "system", content: systemMessage },
          ...messages.slice(-10), // Keep context window manageable
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!openaiRes.ok) {
      const errBody = await openaiRes.text();
      return new Response(
        JSON.stringify({ error: "OpenAI API error", details: errBody }),
        { status: openaiRes.status, headers: { "Content-Type": "application/json" } }
      );
    }

    // Forward the SSE stream
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = openaiRes.body!.getReader();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith("data: ")) continue;
              const data = trimmed.slice(6);
              if (data === "[DONE]") {
                controller.close();
                return;
              }
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                // Skip malformed chunks
              }
            }
          }
        } catch (err) {
          controller.error(err);
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
