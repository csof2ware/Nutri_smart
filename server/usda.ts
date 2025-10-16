interface USDANutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: USDANutrient[];
}

interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const NUTRIENT_IDS = {
  ENERGY: 1008, // calories
  PROTEIN: 1003,
  CARBS: 1005,
  FAT: 1004,
};

export async function getNutritionData(foodName: string, grams: number = 100): Promise<NutritionData> {
  try {
    const apiKey = process.env.USDA_API_KEY;
    if (!apiKey) {
      throw new Error("USDA_API_KEY not configured");
    }

    // Search for food
    const searchUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(foodName)}&pageSize=1&api_key=${apiKey}`;
    const searchResponse = await fetch(searchUrl);
    
    if (!searchResponse.ok) {
      throw new Error(`USDA API error: ${searchResponse.statusText}`);
    }

    const searchData = await searchResponse.json();
    
    if (!searchData.foods || searchData.foods.length === 0) {
      // Fallback to generic estimates if not found
      return estimateNutrition(foodName, grams);
    }

    const food: USDAFood = searchData.foods[0];
    const nutrients = food.foodNutrients;

    // Extract nutrients per 100g
    const calories = nutrients.find(n => n.nutrientId === NUTRIENT_IDS.ENERGY)?.value || 0;
    const protein = nutrients.find(n => n.nutrientId === NUTRIENT_IDS.PROTEIN)?.value || 0;
    const carbs = nutrients.find(n => n.nutrientId === NUTRIENT_IDS.CARBS)?.value || 0;
    const fat = nutrients.find(n => n.nutrientId === NUTRIENT_IDS.FAT)?.value || 0;

    // Adjust for actual portion size
    const factor = grams / 100;

    return {
      calories: calories * factor,
      protein: protein * factor,
      carbs: carbs * factor,
      fat: fat * factor,
    };
  } catch (error: any) {
    console.error("Error fetching USDA data:", error);
    // Fallback to estimates
    return estimateNutrition(foodName, grams);
  }
}

// Fallback nutrition estimates for common Brazilian foods
function estimateNutrition(foodName: string, grams: number): NutritionData {
  const lowerName = foodName.toLowerCase();
  const factor = grams / 100;

  // Common Brazilian foods (per 100g)
  const estimates: Record<string, NutritionData> = {
    'arroz': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    'feijao': { calories: 77, protein: 4.5, carbs: 14, fat: 0.5 },
    'frango': { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    'carne': { calories: 250, protein: 26, carbs: 0, fat: 15 },
    'peixe': { calories: 100, protein: 20, carbs: 0, fat: 2 },
    'ovo': { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
    'batata': { calories: 77, protein: 2, carbs: 17, fat: 0.1 },
    'macarrao': { calories: 131, protein: 5, carbs: 25, fat: 1.1 },
    'salada': { calories: 15, protein: 1, carbs: 3, fat: 0.2 },
    'tomate': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
    'alface': { calories: 5, protein: 0.5, carbs: 1, fat: 0.1 },
    'queijo': { calories: 350, protein: 25, carbs: 1, fat: 27 },
    'leite': { calories: 42, protein: 3.4, carbs: 5, fat: 1 },
    'pao': { calories: 265, protein: 9, carbs: 49, fat: 3.2 },
  };

  // Find matching estimate
  for (const [key, value] of Object.entries(estimates)) {
    if (lowerName.includes(key)) {
      return {
        calories: value.calories * factor,
        protein: value.protein * factor,
        carbs: value.carbs * factor,
        fat: value.fat * factor,
      };
    }
  }

  // Generic fallback (mixed meal estimate)
  return {
    calories: 150 * factor,
    protein: 8 * factor,
    carbs: 20 * factor,
    fat: 5 * factor,
  };
}
