
import React, { useState, useEffect } from 'react';
import { 
  Search, ChefHat, Clock, ChevronRight, MessageSquare, X, Check, 
  Heart, ShoppingBasket, Trash2, ListChecks, Sparkles, Wand2, RefreshCw, Send, Play, ChevronLeft, ChevronRight as ChevronRightIcon
} from 'lucide-react';
import { getRecipesSuggestions, modifyRecipe } from '../services/geminiService';
import { Recipe } from '../types';

interface RecipesProps {
  favorites: Recipe[];
  onToggleFavorite: (recipe: Recipe) => void;
  shoppingList: {name: string, bought: boolean}[];
  onAddToList: (ingredients: string[]) => void;
  onToggleItem: (name: string) => void;
  onRemoveFromList: (name: string) => void;
  onClearList: () => void;
  isPremium: boolean;
  prefilledSearch?: string;
  onClearPrefilled?: () => void;
}

const Recipes: React.FC<RecipesProps> = ({ 
  favorites, onToggleFavorite, shoppingList, 
  onAddToList, onToggleItem, onRemoveFromList, onClearList,
  isPremium, prefilledSearch, onClearPrefilled
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [tweaking, setTweaking] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'favorites' | 'list'>('search');
  const [tweakRequest, setTweakRequest] = useState('');
  const [showTweakInput, setShowTweakInput] = useState(false);
  const [cookMode, setCookMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (prefilledSearch) {
      setQuery(prefilledSearch);
      fetchRecipes(undefined, prefilledSearch);
      if (onClearPrefilled) onClearPrefilled();
    }
  }, [prefilledSearch]);

  const fetchRecipes = async (e?: React.FormEvent, customQuery?: string) => {
    e?.preventDefault();
    const finalQuery = customQuery || query;
    if (!finalQuery) return;
    
    setLoading(true);
    setActiveTab('search');
    try {
      const data = await getRecipesSuggestions(finalQuery);
      const recipesWithId = data.recipes.map((r: any) => ({
        ...r,
        id: r.id || r.title.replace(/\s+/g, '-').toLowerCase()
      }));
      setRecipes(recipesWithId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTweak = async () => {
    if (!selectedRecipe || !tweakRequest || tweaking) return;
    setTweaking(true);
    try {
      const updated = await modifyRecipe(selectedRecipe, tweakRequest);
      setSelectedRecipe(updated);
      setShowTweakInput(false);
      setTweakRequest('');
    } catch (err) {
      console.error(err);
    } finally {
      setTweaking(false);
    }
  };

  const isFavorite = (recipe: Recipe) => favorites.some(f => f.title === recipe.title);

  const renderRecipeList = (list: Recipe[]) => (
    <div className="space-y-4">
      {list.map((recipe, idx) => (
        <div 
          key={idx} 
          className="bg-white rounded-[2rem] border border-stone-100 shadow-sm overflow-hidden hover:shadow-xl transition-all group relative"
        >
          <div className="absolute right-4 top-4 z-10">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(recipe);
              }}
              className={`p-2 rounded-full backdrop-blur-md shadow-sm transition-all ${isFavorite(recipe) ? 'bg-red-50 text-red-500' : 'bg-stone-50 text-stone-400 hover:text-red-400'}`}
            >
              <Heart size={20} fill={isFavorite(recipe) ? "currentColor" : "none"} />
            </button>
          </div>
          
          <div className="p-6 cursor-pointer" onClick={() => { setSelectedRecipe(recipe); setCurrentStep(0); }}>
            <div className="pr-10 mb-3">
              <h3 className="font-bold text-lg text-stone-900 leading-tight group-hover:text-emerald-700 transition-colors">{recipe.title}</h3>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-black uppercase tracking-wider mt-2 inline-block">
                {recipe.difficulty}
              </span>
            </div>
            <p className="text-stone-500 text-sm line-clamp-2 mb-5 leading-relaxed">
              {recipe.description}
            </p>
            
            <div className="flex items-center gap-5 text-stone-400 text-xs font-bold">
              <div className="flex items-center gap-1.5">
                <Clock size={16} className="text-emerald-500" />
                {recipe.prepTime}
              </div>
              <div className="flex items-center gap-1.5">
                <ChefHat size={16} className="text-emerald-500" />
                100% Real
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-black text-stone-800 tracking-tight">Cocina Real</h2>
          <p className="text-stone-500 text-sm">Alimentación sin aditivos.</p>
        </div>
        <div className="flex gap-2 bg-stone-100 p-1 rounded-2xl">
          <TabButton icon={<Search size={16}/>} active={activeTab === 'search'} onClick={() => setActiveTab('search')} />
          <TabButton icon={<Heart size={16}/>} active={activeTab === 'favorites'} onClick={() => setActiveTab('favorites')} />
          <TabButton icon={<ShoppingBasket size={16}/>} active={activeTab === 'list'} onClick={() => setActiveTab('list')} />
        </div>
      </div>

      {activeTab === 'search' && (
        <>
          <form onSubmit={(e) => fetchRecipes(e)} className="relative">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué quieres cocinar hoy?"
              className="w-full pl-14 pr-4 py-5 rounded-[2rem] bg-white border border-stone-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm font-medium"
            />
            <MessageSquare className="absolute left-5 top-5 text-stone-400" size={24} />
            <button 
              type="submit"
              disabled={loading}
              className="absolute right-3 top-3 bg-emerald-600 text-white p-2.5 rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
            >
              {loading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white animate-spin rounded-full" /> : <Search size={24} />}
            </button>
          </form>

          {!loading && recipes.length === 0 && (
            <div className="grid grid-cols-2 gap-4">
              <RecipeCategory icon="🍳" label="Desayunos" onClick={() => fetchRecipes(undefined, "Desayunos saludables sin harinas refinadas")} />
              <RecipeCategory icon="🥗" label="Ensaladas" onClick={() => fetchRecipes(undefined, "Ensaladas ricas en proteína real")} />
              <RecipeCategory icon="🍲" label="Legumbres" onClick={() => fetchRecipes(undefined, "Guisos de legumbres con verduras frescas")} />
              <RecipeCategory icon="🧁" label="Postres" onClick={() => fetchRecipes(undefined, "Dulces saludables solo con fruta y frutos secos")} />
            </div>
          )}

          {recipes.length > 0 && renderRecipeList(recipes)}
        </>
      )}

      {activeTab === 'favorites' && (
        <div className="space-y-6">
          {favorites.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-stone-200">
              <Heart size={48} className="text-stone-200 mx-auto mb-4" />
              <p className="text-stone-400 font-bold">Aún no tienes favoritos</p>
              <button onClick={() => setActiveTab('search')} className="text-emerald-600 text-sm font-bold mt-2">Buscar recetas</button>
            </div>
          ) : (
            renderRecipeList(favorites)
          )}
        </div>
      )}

      {activeTab === 'list' && (
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-stone-100 min-h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-stone-800 flex items-center gap-2">
              <ListChecks className="text-emerald-600" size={20} />
              Cesta de la Compra
            </h3>
            {shoppingList.length > 0 && (
              <button onClick={onClearList} className="text-red-400 p-2 hover:bg-red-50 rounded-xl transition-colors">
                <Trash2 size={18} />
              </button>
            )}
          </div>

          {shoppingList.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-stone-400 text-sm font-medium">Tu cesta está vacía.<br/>Añade ingredientes desde las recetas.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {shoppingList.map((item, i) => (
                <div key={i} className={`flex items-center justify-between group p-3 rounded-xl border transition-all ${item.bought ? 'bg-stone-50 border-stone-100 opacity-60' : 'bg-emerald-50/30 border-emerald-100'}`}>
                  <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => onToggleItem(item.name)}>
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.bought ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-stone-300'}`}>
                      {item.bought && <Check size={12} className="text-white" />}
                    </div>
                    <span className={`text-sm font-medium ${item.bought ? 'text-stone-400 line-through' : 'text-stone-700'}`}>{item.name}</span>
                  </div>
                  <button onClick={() => onRemoveFromList(item.name)} className="text-stone-300 hover:text-red-400 transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedRecipe && !cookMode && (
        <div className="fixed inset-0 z-[100] bg-stone-900/40 backdrop-blur-sm p-4 flex items-end sm:items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md h-[85vh] sm:h-auto sm:max-h-[85vh] rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl animate-in slide-in-from-bottom-10">
            <div className="p-6 flex justify-between items-center border-b border-stone-100">
              <h3 className="text-xl font-black text-stone-800 line-clamp-1">{selectedRecipe.title}</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCookMode(true)}
                  className="p-2 bg-emerald-600 text-white rounded-full shadow-lg shadow-emerald-200"
                >
                  <Play size={20} />
                </button>
                {isPremium && (
                  <button 
                    onClick={() => setShowTweakInput(!showTweakInput)}
                    className={`p-2 rounded-full ${showTweakInput ? 'bg-amber-100 text-amber-600' : 'bg-stone-50 text-stone-400'}`}
                  >
                    <Wand2 size={20} />
                  </button>
                )}
                <button 
                  onClick={() => onToggleFavorite(selectedRecipe)} 
                  className={`p-2 rounded-full ${isFavorite(selectedRecipe) ? 'bg-red-50 text-red-500' : 'bg-stone-50 text-stone-400'}`}
                >
                  <Heart size={20} fill={isFavorite(selectedRecipe) ? "currentColor" : "none"} />
                </button>
                <button onClick={() => setSelectedRecipe(null)} className="p-2 bg-stone-100 rounded-full text-stone-500">
                  <X size={24} />
                </button>
              </div>
            </div>

            {showTweakInput && (
              <div className="p-6 bg-amber-50 border-b border-amber-100 space-y-3 animate-in slide-in-from-top-4">
                <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest">IA Recipe Tweaker Pro</p>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={tweakRequest}
                    onChange={(e) => setTweakRequest(e.target.value)}
                    placeholder="Hazla vegana, añade más proteína..."
                    className="flex-1 bg-white border border-amber-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button 
                    onClick={handleTweak}
                    disabled={tweaking || !tweakRequest}
                    className="bg-amber-600 text-white p-2.5 rounded-xl hover:bg-amber-700 disabled:opacity-50"
                  >
                    {tweaking ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              <section>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-sm font-black text-emerald-700 uppercase tracking-widest">Ingredientes</h4>
                  <button 
                    onClick={() => onAddToList(selectedRecipe.ingredients)}
                    className="text-[10px] font-bold bg-emerald-600 text-white px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg shadow-emerald-100 active:scale-95 transition-all"
                  >
                    <ShoppingBasket size={12} /> AÑADIR TODOS
                  </button>
                </div>
                <div className="grid gap-3">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <div key={i} className="flex items-start gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-100">
                      <div className="w-5 h-5 rounded-full border-2 border-emerald-300 bg-white flex-shrink-0 flex items-center justify-center">
                        <Check size={12} className="text-emerald-600 opacity-50" />
                      </div>
                      <span className="text-sm font-medium text-stone-700">{ing}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="text-sm font-black text-emerald-700 uppercase tracking-widest mb-4">Preparación</h4>
                <div className="space-y-6">
                  {selectedRecipe.instructions.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 font-black text-sm">
                        {i + 1}
                      </div>
                      <p className="text-sm text-stone-600 leading-relaxed font-medium pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {selectedRecipe && cookMode && (
        <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in zoom-in-95 duration-500">
           <div className="p-6 border-b flex justify-between items-center">
              <button onClick={() => setCookMode(false)} className="p-2 text-stone-400"><X size={24} /></button>
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Modo Cocina</span>
                <h3 className="text-xs font-bold text-stone-800">{selectedRecipe.title}</h3>
              </div>
              <div className="w-10"></div>
           </div>
           
           <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="text-emerald-600 font-black text-5xl mb-12 opacity-20">
                Paso {currentStep + 1}
              </div>
              <p className="text-3xl font-black text-stone-800 leading-tight">
                {selectedRecipe.instructions[currentStep]}
              </p>
           </div>

           <div className="p-8 border-t space-y-6">
              <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full transition-all duration-500" 
                  style={{ width: `${((currentStep + 1) / selectedRecipe.instructions.length) * 100}%` }}
                />
              </div>
              <div className="flex justify-between gap-4">
                <button 
                  disabled={currentStep === 0}
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="flex-1 py-5 bg-stone-100 text-stone-600 rounded-3xl font-bold flex items-center justify-center gap-2 disabled:opacity-30"
                >
                  <ChevronLeft /> ANTERIOR
                </button>
                {currentStep < selectedRecipe.instructions.length - 1 ? (
                  <button 
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    className="flex-[2] py-5 bg-emerald-600 text-white rounded-3xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-emerald-100"
                  >
                    SIGUIENTE <ChevronRightIcon />
                  </button>
                ) : (
                  <button 
                    onClick={() => { setCookMode(false); setSelectedRecipe(null); }}
                    className="flex-[2] py-5 bg-stone-900 text-white rounded-3xl font-bold flex items-center justify-center gap-2"
                  >
                    FINALIZAR RECETA <Check />
                  </button>
                )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ icon, active, onClick }: { icon: React.ReactNode, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${active ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
  >
    {icon}
  </button>
);

const RecipeCategory = ({ icon, label, onClick }: { icon: string, label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="bg-white p-8 rounded-[2rem] border border-stone-100 shadow-sm flex flex-col items-center gap-3 hover:bg-emerald-50 hover:border-emerald-200 transition-all group active:scale-95"
  >
    <span className="text-4xl filter group-hover:scale-110 transition-transform">{icon}</span>
    <span className="text-xs font-black text-stone-700 uppercase tracking-widest">{label}</span>
  </button>
);

export default Recipes;
