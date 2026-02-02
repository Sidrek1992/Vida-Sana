
export interface ScanResult {
  id: string;
  timestamp: number;
  productName: string;
  isUPF: boolean; 
  containsRefinedFlour: boolean;
  ingredientsFound: string[];
  healthScore: number; 
  analysis: string;
  alternatives: string[];
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  difficulty: string;
}

export interface MealPlanDay {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
}

export interface WeightLog {
  date: string;
  weight: number;
}

export interface DailyMeal {
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  email: string;
  age: number;
  weight: number; 
  height: number; 
  targetWeight?: number;
  goal: 'lose_weight' | 'gain_muscle' | 'health_only';
  onboardingComplete: boolean;
  isPremium?: boolean;
}

export type View = 'dashboard' | 'scanner' | 'recipes' | 'education' | 'profile' | 'planner' | 'chat';
