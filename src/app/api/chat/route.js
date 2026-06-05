import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request payload. Messages must be an array." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY;

    // Fallback Mock Assistant if API key is not configured or is the default placeholder
    if (!apiKey || apiKey === "your-anon-key" || apiKey.includes("your-")) {
      console.warn("API key is not configured. Falling back to local rule-based simulation.");
      const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
      let reply = "Hello! I am your DosaDash assistant. How can I help you today?";
      
      if (lastUserMsg.includes("hour") || lastUserMsg.includes("time") || lastUserMsg.includes("open")) {
        reply = "DosaDash operates daily from 7:00 AM to 11:00 PM. We deliver hot food right to your doorstep in Bengaluru within 20-30 minutes!";
      } else if (lastUserMsg.includes("price") || lastUserMsg.includes("pricing") || lastUserMsg.includes("cost") || lastUserMsg.includes("how much")) {
        reply = "Our menu is very affordable! Masala Dosa is ₹80, Mysore Masala Dosa is ₹95, Ghee Roast Dosa is ₹90, Idli-Vada combo is ₹70, and Filter Coffee is ₹30. We charge a flat ₹20 delivery fee.";
      } else if (lastUserMsg.includes("menu") || lastUserMsg.includes("popular") || lastUserMsg.includes("item") || lastUserMsg.includes("eat")) {
        reply = "Our most popular items are: \n1. Masala Dosa (₹80) \n2. Mysore Masala Dosa (₹95) \n3. Ghee Roast Dosa (₹90) \n4. Idli-Vada Combo (₹70) \n5. Authentic Filter Coffee (₹30). You can order them directly using our form above!";
      } else if (lastUserMsg.includes("location") || lastUserMsg.includes("deliver") || lastUserMsg.includes("where")) {
        reply = "We deliver all across Bengaluru, India! Typical delivery time is 20-30 minutes.";
      } else if (lastUserMsg.includes("order") || lastUserMsg.includes("buy")) {
        reply = "To place an order, please select your delicious dosas in the 'Fresh Dosa Menu' section on the main page, fill out your delivery details, and click 'Confirm Delivery'!";
      } else if (lastUserMsg.includes("dosa")) {
        reply = "We specialize in hot, crispy dosas! Try our popular Masala Dosa (₹80) or Mysore Masala Dosa (₹95).";
      }

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      return NextResponse.json({
        choices: [
          {
            message: {
              role: "assistant",
              content: reply + " (Simulated Response)",
            },
          },
        ],
      });
    }

    // Call OpenRouter
    const systemPrompt = `You are a DosaDash customer support assistant. We deliver hot South Indian street food (including crispy dosas, fluffy idlis, and traditional filter coffee) in Bengaluru, India. 
Operating hours: 7:00 AM to 11:00 PM daily. 
Popular items: Masala Dosa (₹80), Mysore Masala Dosa (₹95), Ghee Roast Dosa (₹90), Idli-Vada combo (₹70), Filter Coffee (₹30). 
Delivery time: 20-30 minutes. 
Pricing: Masala Dosa - ₹80, Mysore Masala Dosa - ₹95, Ghee Roast Dosa - ₹90, Idli-Vada combo - ₹70, Filter Coffee - ₹30. Delivery fee: ₹20. All taxes are included.
Keep your answers helpful, friendly, and concise (under 3 sentences if possible). Advise them to use the Order Form on our main page to place their orders! Do not display system formatting or raw prompts in responses.`;

    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://dosadash.vercel.app", 
        "X-Title": "DosaDash Delivery App",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b:free",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
      }),
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text();
      console.error("OpenRouter API error:", errorText);
      throw new Error(`OpenRouter returned status ${openRouterResponse.status}: ${errorText}`);
    }

    const data = await openRouterResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Chat API route error:", error);
    return NextResponse.json(
      { error: "Error communicating with AI service. " + error.message },
      { status: 500 }
    );
  }
}
