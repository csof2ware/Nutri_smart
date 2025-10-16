import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Nutritional profile fields
  weight: real("weight"), // kg
  height: real("height"), // cm
  age: integer("age"),
  sex: varchar("sex", { length: 10 }), // 'male' or 'female'
  activityLevel: varchar("activity_level", { length: 20 }), // sedentary, light, moderate, intense, veryIntense
  goal: varchar("goal", { length: 20 }), // lose_weight, gain_muscle, maintain
  // Calculated daily targets
  targetCalories: real("target_calories"),
  targetProtein: real("target_protein"),
  targetCarbs: real("target_carbs"),
  targetFat: real("target_fat"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Recipes table
export const recipes = pgTable("recipes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ingredients: jsonb("ingredients").notNull().$type<string[]>(),
  instructions: text("instructions").notNull(),
  prepTime: integer("prep_time").notNull(), // minutes
  difficulty: varchar("difficulty", { length: 10 }).notNull(), // easy, medium, hard
  servings: integer("servings").notNull(),
  // Nutritional values per serving
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  imageUrl: text("image_url"),
  tags: jsonb("tags").$type<string[]>(), // vegetarian, gluten-free, etc
  createdAt: timestamp("created_at").defaultNow(),
});

// Fridge photos table
export const fridgePhotos = pgTable("fridge_photos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  photoUrl: text("photo_url").notNull(),
  identifiedIngredients: jsonb("identified_ingredients").notNull().$type<string[]>(),
  suggestedRecipeIds: jsonb("suggested_recipe_ids").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Meals table (logged meals)
export const meals = pgTable("meals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  mealType: varchar("meal_type", { length: 20 }).notNull(), // breakfast, lunch, dinner, snack
  photoUrl: text("photo_url"),
  foods: jsonb("foods").notNull().$type<Array<{
    name: string;
    quantity: number; // grams
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>>(),
  totalCalories: real("total_calories").notNull(),
  totalProtein: real("total_protein").notNull(),
  totalCarbs: real("total_carbs").notNull(),
  totalFat: real("total_fat").notNull(),
  mealDate: timestamp("meal_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  fridgePhotos: many(fridgePhotos),
  meals: many(meals),
}));

export const fridgePhotosRelations = relations(fridgePhotos, ({ one }) => ({
  user: one(users, {
    fields: [fridgePhotos.userId],
    references: [users.id],
  }),
}));

export const mealsRelations = relations(meals, ({ one }) => ({
  user: one(users, {
    fields: [meals.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
  createdAt: true,
});
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
export type Recipe = typeof recipes.$inferSelect;

export const insertFridgePhotoSchema = createInsertSchema(fridgePhotos).omit({
  id: true,
  createdAt: true,
});
export type InsertFridgePhoto = z.infer<typeof insertFridgePhotoSchema>;
export type FridgePhoto = typeof fridgePhotos.$inferSelect;

export const insertMealSchema = createInsertSchema(meals).omit({
  id: true,
  createdAt: true,
});
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof meals.$inferSelect;

// Update user profile schema
export const updateUserProfileSchema = z.object({
  weight: z.number().positive(),
  height: z.number().positive(),
  age: z.number().int().positive(),
  sex: z.enum(['male', 'female']),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'intense', 'veryIntense']),
  goal: z.enum(['lose_weight', 'gain_muscle', 'maintain']),
});
export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;
