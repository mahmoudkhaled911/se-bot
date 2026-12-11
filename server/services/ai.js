const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM = `You are SE-Bot, a senior software engineer.
The user describes a system (Arabic, Egyptian dialect, or English).
Return ONLY valid JSON with this exact shape:
{
  "summary": "short Arabic reply to the user",
  "srs": {
    "introduction": "...",
    "actors": ["..."],
    "functional": ["FR1: ..."],
    "nonFunctional": ["NFR1: ..."]
  },
  "diagrams": {
    "useCase": "mermaid flowchart LR code showing actors and use cases",
    "class": "mermaid classDiagram code",
    "sequence": "mermaid sequenceDiagram code for the main scenario",
    "erd": "mermaid erDiagram code"
  },
  "entities": [
    { "name": "Book", "fields": [ { "name": "title", "type": "String" } ] }
  ]
}
Field types must be one of: String, Number, Boolean, Date. Entity and field names in English camelCase. Write SRS text in English. Mermaid code must be valid, no markdown fences.`;

async function generate(description, previous, change) {
  let prompt = "System description:\n" + description;
  if (previous) {
    prompt += "\n\nCurrent design (JSON):\n" + JSON.stringify(previous) +
      "\n\nApply this change and return the full updated JSON:\n" + change;
  }
  const r = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    contents: prompt,
    config: { systemInstruction: SYSTEM, responseMimeType: "application/json" },
  });
  return JSON.parse(r.text);
}

module.exports = { generate };
