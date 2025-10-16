// Integration with javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  recipes,
  fridgePhotos,
  meals,
  type User,
  type UpsertUser,
  type Recipe,
  type InsertRecipe,
  type FridgePhoto,
  type InsertFridgePhoto,
  type Meal,
  type InsertMeal,
  type UpdateUserProfile,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User>;
  
  // Recipe operations
  getAllRecipes(): Promise<Recipe[]>;
  getRecipe(id: string): Promise<Recipe | undefined>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  getRecipesByIngredients(ingredients: string[]): Promise<Recipe[]>;
  
  // Fridge photo operations
  createFridgePhoto(photo: InsertFridgePhoto): Promise<FridgePhoto>;
  getFridgePhoto(id: string): Promise<FridgePhoto | undefined>;
  getUserFridgePhotos(userId: string): Promise<FridgePhoto[]>;
  
  // Meal operations
  createMeal(meal: InsertMeal): Promise<Meal>;
  getUserMeals(userId: string, startDate: Date, endDate: Date): Promise<Meal[]>;
  getTodayMeals(userId: string): Promise<Meal[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User> {
    // Calculate nutritional targets using Harris-Benedict formula
    const { weight, height, age, sex, activityLevel, goal } = profile;
    
    // Calculate BMR (Basal Metabolic Rate)
    let bmr: number;
    if (sex === 'male') {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    // Apply activity level multiplier
    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      intense: 1.725,
      veryIntense: 1.9,
    };
    const tdee = bmr * activityMultipliers[activityLevel];

    // Adjust for goal
    let targetCalories: number;
    let proteinPerKg: number;
    let fatPercentage: number;

    switch (goal) {
      case 'lose_weight':
        targetCalories = tdee - 500; // 500 cal deficit
        proteinPerKg = 2.0; // Higher protein to preserve muscle
        fatPercentage = 0.25;
        break;
      case 'gain_muscle':
        targetCalories = tdee + 300; // 300 cal surplus
        proteinPerKg = 2.2;
        fatPercentage = 0.25;
        break;
      case 'maintain':
      default:
        targetCalories = tdee;
        proteinPerKg = 1.6;
        fatPercentage = 0.30;
        break;
    }

    const targetProtein = weight * proteinPerKg;
    const targetFat = (targetCalories * fatPercentage) / 9; // 9 cal per gram of fat
    const targetCarbs = (targetCalories - (targetProtein * 4 + targetFat * 9)) / 4; // 4 cal per gram

    const [user] = await db
      .update(users)
      .set({
        ...profile,
        targetCalories,
        targetProtein,
        targetCarbs,
        targetFat,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return user;
  }

  // Recipe operations
  async getAllRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes).orderBy(desc(recipes.createdAt));
  }

  async getRecipe(id: string): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe;
  }

  async createRecipe(recipeData: InsertRecipe): Promise<Recipe> {
    const [recipe] = await db.insert(recipes).values({
      ...recipeData,
      ingredients: recipeData.ingredients as unknown as string[],
      tags: recipeData.tags as unknown as string[] | undefined,
    }).returning();
    return recipe;
  }

  async getRecipesByIngredients(ingredients: string[]): Promise<Recipe[]> {
    // Get all recipes and filter by matching ingredients
    const allRecipes = await db.select().from(recipes);
    
    return allRecipes
      .map(recipe => {
        const recipeIngredients = recipe.ingredients.map((i: string) => i.toLowerCase());
        const matchCount = ingredients.filter(ing => 
          recipeIngredients.some(ri => ri.includes(ing.toLowerCase()) || ing.toLowerCase().includes(ri))
        ).length;

        return {
          ...recipe,
          matchCount,
        };
      })
      .filter(r => r.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 5);
  }

  // Fridge photo operations
  async createFridgePhoto(photoData: InsertFridgePhoto): Promise<FridgePhoto> {
    const [photo] = await db.insert(fridgePhotos).values({
      ...photoData,
      identifiedIngredients: photoData.identifiedIngredients as unknown as string[],
      suggestedRecipeIds: photoData.suggestedRecipeIds as unknown as string[] | undefined,
    }).returning();
    return photo;
  }

  async getFridgePhoto(id: string): Promise<FridgePhoto | undefined> {
    const [photo] = await db.select().from(fridgePhotos).where(eq(fridgePhotos.id, id));
    return photo;
  }

  async getUserFridgePhotos(userId: string): Promise<FridgePhoto[]> {
    return await db
      .select()
      .from(fridgePhotos)
      .where(eq(fridgePhotos.userId, userId))
      .orderBy(desc(fridgePhotos.createdAt));
  }

  // Meal operations
  async createMeal(mealData: InsertMeal): Promise<Meal> {
    const [meal] = await db.insert(meals).values({
      ...mealData,
      foods: mealData.foods as unknown as Array<{
        name: string;
        quantity: number;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
      }>,
    }).returning();
    return meal;
  }

  async getUserMeals(userId: string, startDate: Date, endDate: Date): Promise<Meal[]> {
    return await db
      .select()
      .from(meals)
      .where(
        and(
          eq(meals.userId, userId),
          gte(meals.mealDate, startDate),
          lte(meals.mealDate, endDate)
        )
      )
      .orderBy(desc(meals.mealDate));
  }

  async getTodayMeals(userId: string): Promise<Meal[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.getUserMeals(userId, today, tomorrow);
  }
}

export const storage = new DatabaseStorage();
