export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sugar?: number;
}

export interface Ingredient {
  name: string;
  amount: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTimeMinutes: number;
  macros: MacroNutrients;
  tags: string[];
  ingredients?: Ingredient[];
  instructions?: string[];
  imageUrl?: string; // Can be a placeholder or a Gemini generated image
  isAI?: boolean;
  nutritionTip?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  amount: string;
  recipeId?: string;
  recipeTitle?: string;
  checked: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recipes?: Recipe[]; // The assistant might return recipes attached to a message
  timestamp: Date;
}

export enum AppView {
  HOME = 'HOME',
  RECIPES = 'RECIPES',
  PLAN = 'PLAN',
  SHOPPING = 'SHOPPING',
  PROFILE = 'PROFILE'
}

export enum Category {
  FIT = 'Fit',
  BALANCED = 'Balanceada',
  GOURMET = 'Gourmet',
  BREAKFAST = 'Desayuno',
  LUNCH = 'Almuerzo',
  DINNER = 'Cena',
  SNACK = 'Snack',
  VEGAN = 'Vegano'
}