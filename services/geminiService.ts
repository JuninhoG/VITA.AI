import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Recipe } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Defined separately to be reused if needed, keeping the code clean
const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    prepTimeMinutes: { type: Type.NUMBER },
    macros: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.NUMBER },
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fats: { type: Type.NUMBER },
        fiber: { type: Type.NUMBER },
        sugar: { type: Type.NUMBER },
      },
      required: ["calories", "protein", "carbs", "fats", "fiber", "sugar"],
    },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.STRING },
        }
      }
    },
    instructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    nutritionTip: { type: Type.STRING }
  },
  required: ["id", "title", "description", "prepTimeMinutes", "macros", "tags", "ingredients", "instructions", "nutritionTip"],
};

/**
 * Converses with VITA A.I. capable of generating recipes and text responses.
 */
export const chatWithVita = async (
  userMessage: string, 
  history: { role: 'user' | 'assistant', text: string }[]
): Promise<{ answer: string; recipes: Recipe[] }> => {
  try {
    // Construct context from history
    const historyContext = history.slice(-5).map(msg => 
      `${msg.role === 'user' ? 'Usuario' : 'VITA'}: ${msg.text}`
    ).join('\n');

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Actúa como VITA A.I., un asistente de nutrición fitness experto, motivador y avanzado.
      
      CONTEXTO DE LA CONVERSACIÓN:
      ${historyContext}
      Usuario: ${userMessage}

      TU OBJETIVO:
      1. Responder al usuario de forma natural, conversacional y experta (como ChatGPT).
      2. SI el usuario pide recetas o ideas de comida, GENERA recetas estructuradas en el campo 'recipes'.
      3. SI el usuario solo hace preguntas generales o saluda, deja el campo 'recipes' vacío ([]) y responde en 'answer'.
      4. Si generas recetas, en tu 'answer' menciona que pueden ver los detalles, descargar PDF o agregar ingredientes a la lista de compras.

      REGLAS DE NUTRICIÓN:
      - Cálculos de macros precisos.
      - Enfoque en salud, rendimiento deportivo y comida real.
      
      FORMATO DE RESPUESTA (JSON):
      Devuelve SIEMPRE un objeto JSON con:
      - 'answer': Tu respuesta textual al usuario.
      - 'recipes': Array de objetos Recipe (puede estar vacío).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            recipes: {
              type: Type.ARRAY,
              items: recipeSchema,
            },
          },
          required: ["answer", "recipes"],
        },
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      
      // Post-process recipes to ensure they have IDs and flags
      const processedRecipes = (data.recipes || []).map((r: Recipe) => ({
        ...r,
        id: r.id || Math.random().toString(36).substr(2, 9),
        isAI: true
      }));

      return {
        answer: data.answer,
        recipes: processedRecipes
      };
    }
    
    throw new Error("No response from AI");
  } catch (error) {
    console.error("Error chatting with Vita:", error);
    throw error;
  }
};

/**
 * Generates an image for a specific recipe using Gemini 2.5 Flash Image.
 */
export const generateRecipeImage = async (recipeTitle: string, recipeDescription: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a photorealistic, high-quality food image of the following dish: "${recipeTitle}".
            Description of ingredients: ${recipeDescription}.
            
            Crucial Requirements:
            1. The image MUST explicitly show the food mentioned in the title (${recipeTitle}).
            2. Professional food photography style, shallow depth of field, 8k resolution.
            3. Appetizing, vibrant fresh ingredients, soft natural lighting.
            4. Plated beautifully on a table setting.
            5. No text overlays.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      },
    });

    // Iterate parts to find inlineData
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    return null;

  } catch (error) {
    console.error("Error generating image:", error);
    // Fallback to null so UI can show a placeholder or fallback logic
    return null;
  }
};

/**
 * Returns a high-quality fallback image based on title keywords
 * to ensure variety even if AI generation fails or is pending.
 */
export const getFallbackImage = (title: string): string => {
  const t = title.toLowerCase();
  
  if (t.includes('avena') || t.includes('panqueque') || t.includes('tostada') || t.includes('desayuno') || t.includes('huevo')) {
    return 'https://images.unsplash.com/photo-1494859802809-d069c9b71d23?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Breakfast/Oats
  }
  if (t.includes('pollo') || t.includes('pavo')) {
    return 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Chicken
  }
  if (t.includes('pescado') || t.includes('atún') || t.includes('salmon') || t.includes('salmón')) {
    return 'https://images.unsplash.com/photo-1467003909585-2f8a7270028d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Fish
  }
  if (t.includes('carne') || t.includes('lomo') || t.includes('ternera')) {
    return 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Meat
  }
  if (t.includes('ensalada') || t.includes('bowl') || t.includes('verde')) {
    return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Salad/Bowl
  }
  if (t.includes('batido') || t.includes('smoothie')) {
    return 'https://images.unsplash.com/photo-1553530979-7ee52a2670c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Smoothie
  }
  if (t.includes('pasta') || t.includes('fideos') || t.includes('arroz')) {
    return 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // Pasta/Rice
  }
  
  // Generic healthy colorful food
  return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
}