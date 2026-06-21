import Groq from "groq-sdk";

function getGroqClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY environment variable is required.");
  }

  return new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });
}

export async function askAI(question, context) {
  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are TourGuide AI. Help users with tourism information.",
        },
        {
          role: "user",
          content: `
Context:
${context}

Question:
${question}
          `,
        },
      ],
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error(error);
    return "Sorry, I couldn't process your request.";
  }
}