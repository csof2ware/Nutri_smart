import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { identifyIngredientsFromImage, identifyFoodsFromMeal } from "./openai";
import { uploadImageToCloudinary } from "./cloudinary";
import { getNutritionData } from "./usda";
import multer from "multer";
import { updateUserProfileSchema } from "@shared/schema";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes (from javascript_log_in_with_replit blueprint)
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.post('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = updateUserProfileSchema.parse(req.body);
      
      const user = await storage.updateUserProfile(userId, profileData);
      res.json(user);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      res.status(400).json({ message: error.message || "Failed to update profile" });
    }
  });

  // Fridge photo routes
  app.post('/api/fridge/analyze', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const imageFile = req.file;

      if (!imageFile) {
        return res.status(400).json({ message: "No image provided" });
      }

      // Upload to Cloudinary
      const imageUrl = await uploadImageToCloudinary(imageFile.buffer, 'nutriia/fridge');

      // Identify ingredients using OpenAI Vision
      const base64Image = imageFile.buffer.toString('base64');
      const ingredients = await identifyIngredientsFromImage(base64Image);

      // Find matching recipes
      const matchingRecipes = await storage.getRecipesByIngredients(ingredients);
      const recipeIds = matchingRecipes.map(r => r.id);

      // Save fridge photo
      const fridgePhoto = await storage.createFridgePhoto({
        userId,
        photoUrl: imageUrl,
        identifiedIngredients: ingredients,
        suggestedRecipeIds: recipeIds,
      });

      res.json(fridgePhoto);
    } catch (error: any) {
      console.error("Error analyzing fridge photo:", error);
      res.status(500).json({ message: error.message || "Failed to analyze photo" });
    }
  });

  // Recipe routes
  app.get('/api/recipes/suggested/:fridgePhotoId', isAuthenticated, async (req: any, res) => {
    try {
      const { fridgePhotoId } = req.params;
      const fridgePhoto = await storage.getFridgePhoto(fridgePhotoId);

      if (!fridgePhoto) {
        return res.status(404).json({ message: "Fridge photo not found" });
      }

      const recipeIds = fridgePhoto.suggestedRecipeIds || [];
      const recipes = await Promise.all(
        recipeIds.map(id => storage.getRecipe(id))
      );

      res.json(recipes.filter(r => r !== undefined));
    } catch (error: any) {
      console.error("Error fetching suggested recipes:", error);
      res.status(500).json({ message: error.message || "Failed to fetch recipes" });
    }
  });

  app.get('/api/recipes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const recipe = await storage.getRecipe(id);

      if (!recipe) {
        return res.status(404).json({ message: "Recipe not found" });
      }

      res.json(recipe);
    } catch (error: any) {
      console.error("Error fetching recipe:", error);
      res.status(500).json({ message: error.message || "Failed to fetch recipe" });
    }
  });

  // Meal routes
  app.post('/api/meals/analyze', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const imageFile = req.file;
      const { mealType } = req.body;

      if (!imageFile) {
        return res.status(400).json({ message: "No image provided" });
      }

      if (!mealType) {
        return res.status(400).json({ message: "Meal type is required" });
      }

      // Upload to Cloudinary
      const imageUrl = await uploadImageToCloudinary(imageFile.buffer, 'nutriia/meals');

      // Identify foods using OpenAI Vision
      const base64Image = imageFile.buffer.toString('base64');
      const identifiedFoods = await identifyFoodsFromMeal(base64Image);

      // Get nutrition data for each food
      const foodsWithNutrition = await Promise.all(
        identifiedFoods.map(async (food) => {
          const nutrition = await getNutritionData(food.name, food.estimatedGrams);
          return {
            name: food.name,
            quantity: food.estimatedGrams,
            calories: nutrition.calories,
            protein: nutrition.protein,
            carbs: nutrition.carbs,
            fat: nutrition.fat,
          };
        })
      );

      // Calculate totals
      const totalCalories = foodsWithNutrition.reduce((sum, f) => sum + f.calories, 0);
      const totalProtein = foodsWithNutrition.reduce((sum, f) => sum + f.protein, 0);
      const totalCarbs = foodsWithNutrition.reduce((sum, f) => sum + f.carbs, 0);
      const totalFat = foodsWithNutrition.reduce((sum, f) => sum + f.fat, 0);

      // Save meal
      const meal = await storage.createMeal({
        userId,
        mealType,
        photoUrl: imageUrl,
        foods: foodsWithNutrition,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFat,
        mealDate: new Date(),
      });

      res.json(meal);
    } catch (error: any) {
      console.error("Error analyzing meal:", error);
      res.status(500).json({ message: error.message || "Failed to analyze meal" });
    }
  });

  app.get('/api/meals/today', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const meals = await storage.getTodayMeals(userId);
      res.json(meals);
    } catch (error: any) {
      console.error("Error fetching today's meals:", error);
      res.status(500).json({ message: error.message || "Failed to fetch meals" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
