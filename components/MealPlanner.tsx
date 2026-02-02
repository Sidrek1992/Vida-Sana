
import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, ChefHat, Sparkles, ChevronRight, AlertCircle, ShoppingBasket, Check, Search } from 'lucide-react';
import { generateMealPlan, extractIngredientsFromDay } from '../services/geminiService';
import { UserProfile, MealPlanDay } from '../types';

interface MealPlannerProps {
  user: UserProfile;
  onAddIngredients: (ingredients: string[]) => void;
  onSearchRecipe: (query: string) => void;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ user, onAddIngredients, onSearchRecipe }) => {
  const [plan, setPlan] = useState<MealPlanDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [extractingId, setExtractingId] = useState<number | null>(null);

  useEffect(() => {
    const savedPlan = localStorage.getItem('sano_real_mealplan');
    if (savedPlan) setPlan(JSON.parse(savedPlan));
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const newPlan = await generateMealPlan(user);
      setPlan(newPlan);
      localStorage.setItem('sano_real_mealplan', JSON.stringify(newPlan));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExtractIngredients = async (day: MealPlanDay, idx: number) => {
    if (extractingId !== null) return;
    setExtractingId(idx);
    try {
      const ingredients = await extractIngredientsFromDay(day);
      onAddIngredients(ingredients);
      setTimeout(() => setExtractingId(null), 1000);
    } catch (err) {
      console.error(err);
      setExtractingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-stone-800 tracking-tight">Planificador IA</h2>
          <p className="text-stone-500 text-sm">Menús basados en tu perfil.</p>
        </div>
        <button 
          onClick={handleGenerate}
          disabled={loading}
          className="bg-emerald-600 text-white p-3 rounded-2xl shadow-lg shadow-emerald-200 hover:bg-emerald-700 active:scale-95 transition-all"
        >
          {loading ? <RefreshCw className="animate-spin" size={20} /> : <Sparkles size={20} />}
        </button>
      </div>

      {plan.length === 0 && !loading && (
        <div className="bg-white p-10 rounded-[2.5rem] border border-dashed border-stone-200 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <Calendar size={32} />
          </div>
          <h3 className="font-bold text-stone-800">Crea tu primer plan semanal</h3>
          <p className="text-stone-400 text-xs">Gemini diseñará 7 días de comidas reales exclusivas para ti.</p>
          <button 
            onClick={handleGenerate}
            className="w-full py-4 bg-emerald-600 text-white font-bold rounded-2xl"
          >
            Generar con IA
          </button>
        </div>
      )}

      {loading && (
        <div className="py-20 text-center space-y-4">
          <RefreshCw className="animate-spin text-emerald-600 mx-auto" size={48} />
          <p className="text-stone-600 font-bold">Nutricionista digital trabajando...</p>
        </div>
      )}

      <div className="space-y-4">
        {plan.map((day, idx) => (
          <div key={idx} className="bg-white rounded-[2rem] border border-stone-100 shadow-sm overflow-hidden p-6 hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-emerald-700 uppercase tracking-widest text-xs">{day.day}</h3>
              <button 
                onClick={() => handleExtractIngredients(day, idx)}
                disabled={extractingId !== null}
                className={`p-2 rounded-xl transition-all ${extractingId === idx ? 'bg-emerald-100 text-emerald-600' : 'bg-stone-50 text-stone-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
              >
                {extractingId === idx ? <Check size={16}/> : <ShoppingBasket size={16} />}
              </button>
            </div>
            <div className="grid gap-3">
              <MealRow label="Desayuno" text={day.breakfast} onSearch={() => onSearchRecipe(day.breakfast)} />
              <MealRow label="Comida" text={day.lunch} onSearch={() => onSearchRecipe(day.lunch)} />
              <MealRow label="Snack" text={day.snack} onSearch={() => onSearchRecipe(day.snack)} />
              <MealRow label="Cena" text={day.dinner} onSearch={() => onSearchRecipe(day.dinner)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MealRow = ({ label, text, onSearch }: { label: string, text: string, onSearch: () => void }) => (
  <div className="flex justify-between items-start gap-3 border-l-2 border-emerald-100 pl-4 py-1 group/row">
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">{label}</span>
      <p className="text-sm font-medium text-stone-700 leading-tight">{text}</p>
    </div>
    <button 
      onClick={onSearch}
      className="opacity-0 group-hover/row:opacity-100 p-1.5 text-stone-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
      title="Buscar receta"
    >
      <Search size={14} />
    </button>
  </div>
);

export default MealPlanner;
