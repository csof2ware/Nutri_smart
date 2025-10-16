import { storage } from "./storage";

const sampleRecipes = [
  {
    name: "Frango Grelhado com Salada",
    ingredients: ["peito de frango", "alface", "tomate", "cebola", "azeite", "limão"],
    instructions: `1. Tempere o frango com sal, pimenta e limão
2. Grelhe o frango em fogo médio por 6-8 minutos de cada lado
3. Corte a alface, tomate e cebola
4. Monte a salada e regue com azeite e limão
5. Sirva o frango fatiado sobre a salada`,
    prepTime: 25,
    difficulty: "easy" as const,
    servings: 2,
    calories: 280,
    protein: 42,
    carbs: 8,
    fat: 9,
    tags: ["low-carb", "high-protein", "healthy"],
  },
  {
    name: "Omelete de Queijo",
    ingredients: ["ovos", "queijo", "leite", "sal", "pimenta"],
    instructions: `1. Bata 3 ovos com 2 colheres de leite
2. Tempere com sal e pimenta
3. Aqueça uma frigideira antiaderente
4. Despeje os ovos e espalhe o queijo ralado
5. Dobre ao meio quando firmar e sirva`,
    prepTime: 10,
    difficulty: "easy" as const,
    servings: 1,
    calories: 320,
    protein: 24,
    carbs: 3,
    fat: 24,
    tags: ["quick", "breakfast", "high-protein"],
  },
  {
    name: "Arroz Integral com Feijão",
    ingredients: ["arroz integral", "feijão preto", "alho", "cebola", "óleo"],
    instructions: `1. Cozinhe o arroz integral em água fervente por 40 minutos
2. Refogue alho e cebola no óleo
3. Adicione o feijão cozido e tempere
4. Sirva o arroz com o feijão por cima`,
    prepTime: 50,
    difficulty: "easy" as const,
    servings: 4,
    calories: 220,
    protein: 8,
    carbs: 42,
    fat: 3,
    tags: ["vegetarian", "brazilian", "healthy"],
  },
  {
    name: "Salada de Atum",
    ingredients: ["atum em lata", "alface", "tomate", "milho", "azeite", "limão"],
    instructions: `1. Escorra o atum e desfie
2. Corte a alface e tomate
3. Misture tudo em uma tigela
4. Adicione o milho escorrido
5. Tempere com azeite, limão, sal e pimenta`,
    prepTime: 10,
    difficulty: "easy" as const,
    servings: 2,
    calories: 200,
    protein: 26,
    carbs: 12,
    fat: 6,
    tags: ["quick", "high-protein", "low-calorie"],
  },
  {
    name: "Tapioca com Queijo",
    ingredients: ["tapioca", "queijo mussarela", "sal"],
    instructions: `1. Aqueça uma frigideira antiaderente
2. Espalhe a tapioca hidratada formando um círculo
3. Adicione queijo ralado no centro
4. Dobre ao meio quando firmar
5. Deixe derreter e sirva quente`,
    prepTime: 8,
    difficulty: "easy" as const,
    servings: 1,
    calories: 180,
    protein: 12,
    carbs: 22,
    fat: 6,
    tags: ["gluten-free", "quick", "brazilian"],
  },
  {
    name: "Smoothie de Banana com Aveia",
    ingredients: ["banana", "aveia", "leite", "mel", "canela"],
    instructions: `1. Coloque 1 banana no liquidificador
2. Adicione 3 colheres de aveia, 200ml de leite
3. Adicione 1 colher de mel e canela a gosto
4. Bata até ficar cremoso
5. Sirva gelado`,
    prepTime: 5,
    difficulty: "easy" as const,
    servings: 1,
    calories: 280,
    protein: 10,
    carbs: 52,
    fat: 5,
    tags: ["breakfast", "quick", "healthy"],
  },
  {
    name: "Peixe ao Forno com Legumes",
    ingredients: ["filé de peixe", "batata", "cenoura", "abobrinha", "limão", "azeite"],
    instructions: `1. Tempere o peixe com limão, sal e pimenta
2. Corte os legumes em rodelas
3. Disponha tudo em uma assadeira
4. Regue com azeite
5. Asse a 180°C por 30 minutos`,
    prepTime: 40,
    difficulty: "medium" as const,
    servings: 2,
    calories: 300,
    protein: 35,
    carbs: 28,
    fat: 7,
    tags: ["healthy", "low-fat", "omega-3"],
  },
  {
    name: "Wrap de Frango",
    ingredients: ["tortilha", "frango desfiado", "alface", "tomate", "molho"],
    instructions: `1. Aqueça a tortilha
2. Coloque o frango desfiado no centro
3. Adicione alface e tomate picados
4. Regue com seu molho favorito
5. Enrole e sirva`,
    prepTime: 15,
    difficulty: "easy" as const,
    servings: 1,
    calories: 350,
    protein: 32,
    carbs: 35,
    fat: 10,
    tags: ["quick", "high-protein", "lunch"],
  },
];

export async function seedRecipes() {
  console.log("Seeding recipes...");
  
  for (const recipe of sampleRecipes) {
    try {
      await storage.createRecipe(recipe);
      console.log(`✓ Created recipe: ${recipe.name}`);
    } catch (error) {
      console.error(`✗ Failed to create recipe: ${recipe.name}`, error);
    }
  }
  
  console.log("Recipe seeding completed!");
}
