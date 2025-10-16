// Integration with javascript_openai blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function identifyIngredientsFromImage(base64Image: string): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a food identification expert. Analyze the image and identify all visible food ingredients and items.
          Return a JSON object with an "ingredients" array containing ingredient names in Portuguese (Brazil).
          Example: {"ingredients": ["tomate", "alface", "frango", "ovos", "queijo mussarela", "cebola"]}`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identifique todos os ingredientes visíveis nesta foto de geladeira. Retorne um JSON com array 'ingredients'."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    const ingredients = result.ingredients || [];
    
    if (ingredients.length === 0) {
      console.warn("No ingredients identified in image");
    }
    
    return ingredients;
  } catch (error: any) {
    console.error("Error identifying ingredients:", error);
    throw new Error("Falha ao identificar ingredientes: " + error.message);
  }
}

export async function identifyFoodsFromMeal(base64Image: string): Promise<Array<{
  name: string;
  estimatedGrams: number;
}>> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a nutrition expert. Analyze the meal image and identify all foods with estimated quantities.
          Return a JSON object with a "foods" array. Each food should have "name" (in Portuguese) and "estimatedGrams" (number).
          Be realistic with portion sizes. Example: {"foods": [{"name": "arroz branco", "estimatedGrams": 150}, {"name": "frango grelhado", "estimatedGrams": 120}]}`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identifique todos os alimentos nesta refeição e estime as quantidades em gramas."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    const foods = result.foods || [];
    
    if (foods.length === 0) {
      console.warn("No foods identified in meal image");
    }
    
    return foods;
  } catch (error: any) {
    console.error("Error identifying meal foods:", error);
    throw new Error("Falha ao identificar alimentos: " + error.message);
  }
}
