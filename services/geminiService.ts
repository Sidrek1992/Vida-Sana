
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ScanResult, UserProfile, MealPlanDay, Recipe, DailyMeal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFoodLabel = async (base64Image: string): Promise<ScanResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: "Analiza esta etiqueta de ingredientes. Determina si es un ultraprocesado (clasificación NOVA) y si tiene harinas refinadas. Además, busca si hay alertas recientes sobre este tipo de producto o marca. Responde en JSON: { productName, isUPF, containsRefinedFlour, ingredientsFound, healthScore, analysis, alternatives, brandAlerts?: string }",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }]
    }
  });

  const text = response.text?.trim() || "{}";
  return JSON.parse(text);
};

export const getHealthNews = async (): Promise<{ title: string, summary: string, url: string }[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Busca las últimas 3 noticias o alertas de salud sobre seguridad alimentaria, aditivos prohibidos o estudios de nutrición de esta semana en España o Latinoamérica.",
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  // Extraemos URLs de grounding si existen
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const urls = chunks.map((c: any) => c.web?.uri).filter(Boolean);

  const parsedResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Convierte este texto en un array JSON de 3 objetos {title, summary, url} usando estas URLs si están disponibles: ${urls.join(', ')}. Texto: ${response.text}`,
    config: { responseMimeType: "application/json" }
  });

  return JSON.parse(parsedResponse.text || "[]");
};

export const getDailyChallenge = async (goal: string): Promise<{ challenge: string, tip: string, icon: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Genera un reto de "Comida Real" (ej. "Hoy no uses azúcar", "Come 3 colores de verdura") y un consejo corto para un usuario con meta "${goal}". Incluye un emoji de Lucide para el icono. Responde en JSON: { "challenge": string, "tip": string, "icon": string }.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || '{"challenge": "Come algo verde", "tip": "La fibra es tu mejor amiga", "icon": "Leaf"}');
};

export const rateDailyIntake = async (meals: DailyMeal[]): Promise<{ score: number, feedback: string, suggestion: string }> => {
  const mealsSummary = meals.map(m => `${m.type}: ${m.description}`).join(', ');
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Evalúa nutricionalmente estas comidas: ${mealsSummary}. Enfócate en ausencia de ultraprocesados y harinas refinadas. JSON: { score (0-100), feedback, suggestion }`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const getAdditiveInfo = async (query: string): Promise<{ danger: 'low'|'medium'|'high', description: string, commonProducts: string[] }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Explica el aditivo "${query}". Riesgo, descripción y productos comunes. Responde en JSON.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const compareProducts = async (p1: ScanResult, p2: ScanResult): Promise<{ winner: string, comparison: string, keyFactors: string[] }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Compara: A(${p1.productName}) vs B(${p2.productName}). Determina ganador Real Food. JSON: { winner, comparison, keyFactors }`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const getNutritionQuiz = async (): Promise<{ question: string, options: string[], correctIndex: number, explanation: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Genera un reto tipo Quiz de nutrición. JSON: { question, options, correctIndex, explanation }",
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const getRecipesSuggestions = async (prompt: string): Promise<any> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Sugiere 3 recetas de Comida Real para: "${prompt}". JSON: { recipes: Array<{ id, title, description, ingredients, instructions, prepTime, difficulty }> }`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const modifyRecipe = async (recipe: Recipe, request: string): Promise<Recipe> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Modifica "${recipe.title}" según: "${request}". Mantén principios Sano & Real. JSON.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const generateMealPlan = async (user: UserProfile): Promise<MealPlanDay[]> => {
  const prompt = `Plan semanal Comida Real para: ${user.name}, Meta: ${user.goal}. JSON array de objetos (day, breakfast, lunch, dinner, snack).`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "[]");
};

export const extractIngredientsFromDay = async (day: MealPlanDay): Promise<string[]> => {
  const prompt = `Ingredientes para: ${day.breakfast}, ${day.lunch}, ${day.dinner}, ${day.snack}. JSON array.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "[]");
};

export const startNutritionistChat = (instruction: string) => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: instruction,
    }
  });
};
