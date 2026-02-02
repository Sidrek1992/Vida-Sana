
import React, { useState, useEffect } from 'react';
import { View, ScanResult, UserProfile, Recipe, WeightLog, DailyMeal } from './types';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import Recipes from './components/Recipes';
import Education from './components/Education';
import Login from './components/Login';
import Profile from './components/Profile';
import MealPlanner from './components/MealPlanner';
import ChatAssistant from './components/ChatAssistant';
import { 
  Home, 
  Camera, 
  UtensilsCrossed, 
  BookOpen, 
  UserCircle,
  CalendarDays,
  MessageCircleCode
} from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<{name: string, bought: boolean}[]>([]);
  const [waterIntake, setWaterIntake] = useState(0); 
  const [user, setUser] = useState<UserProfile | null>(null);
  const [weightHistory, setWeightHistory] = useState<WeightLog[]>([]);
  const [dailyMeals, setDailyMeals] = useState<DailyMeal[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [prefilledSearch, setPrefilledSearch] = useState('');
  const [selectedHistoryResult, setSelectedHistoryResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('sano_real_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedUser = localStorage.getItem('sano_real_user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const savedFavs = localStorage.getItem('sano_real_favs');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    const savedList = localStorage.getItem('sano_real_list_v3');
    if (savedList) setShoppingList(JSON.parse(savedList));

    const savedWeight = localStorage.getItem('sano_real_weight_logs');
    if (savedWeight) setWeightHistory(JSON.parse(savedWeight));

    const savedMeals = localStorage.getItem('sano_real_daily_meals');
    if (savedMeals) {
      const { data, date } = JSON.parse(savedMeals);
      if (date === new Date().toDateString()) {
        setDailyMeals(data);
      } else {
        setDailyMeals([]);
      }
    }

    const savedWater = localStorage.getItem('sano_real_water');
    if (savedWater) {
      const { value, date } = JSON.parse(savedWater);
      if (date === new Date().toDateString()) {
        setWaterIntake(value);
      } else {
        setWaterIntake(0);
      }
    }
    
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('sano_real_water', JSON.stringify({ 
        value: waterIntake, 
        date: new Date().toDateString() 
      }));
      localStorage.setItem('sano_real_daily_meals', JSON.stringify({
        data: dailyMeals,
        date: new Date().toDateString()
      }));
    }
  }, [waterIntake, dailyMeals, isInitialized]);

  const handleLogin = (userData: UserProfile) => {
    setUser(userData);
    localStorage.setItem('sano_real_user', JSON.stringify(userData));
    // Initial weight log
    const initialLog = [{ date: new Date().toISOString().split('T')[0], weight: userData.weight }];
    setWeightHistory(initialLog);
    localStorage.setItem('sano_real_weight_logs', JSON.stringify(initialLog));
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.clear();
    setActiveView('dashboard');
  };

  const updateProfile = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('sano_real_user', JSON.stringify(updatedUser));
    
    // Check if weight changed to log it
    if (weightHistory.length === 0 || weightHistory[weightHistory.length - 1].weight !== updatedUser.weight) {
      const newLog = [...weightHistory, { date: new Date().toISOString().split('T')[0], weight: updatedUser.weight }];
      setWeightHistory(newLog);
      localStorage.setItem('sano_real_weight_logs', JSON.stringify(newLog));
    }
  };

  const addMeal = (meal: DailyMeal) => {
    setDailyMeals(prev => [...prev, meal]);
  };

  const addToHistory = (result: ScanResult) => {
    const newHistory = [result, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem('sano_real_history', JSON.stringify(newHistory));
  };

  const toggleFavorite = (recipe: Recipe) => {
    const isFav = favorites.some(f => f.title === recipe.title);
    let newFavs = isFav ? favorites.filter(f => f.title !== recipe.title) : [...favorites, recipe];
    setFavorites(newFavs);
    localStorage.setItem('sano_real_favs', JSON.stringify(newFavs));
  };

  const addToShoppingList = (ingredients: string[]) => {
    const currentNames = shoppingList.map(i => i.name.toLowerCase());
    const newItems = ingredients
      .filter(ing => !currentNames.includes(ing.toLowerCase()))
      .map(ing => ({ name: ing, bought: false }));
    const newList = [...shoppingList, ...newItems];
    setShoppingList(newList);
    localStorage.setItem('sano_real_list_v3', JSON.stringify(newList));
  };

  const toggleShoppingItem = (name: string) => {
    const newList = shoppingList.map(item => item.name === name ? { ...item, bought: !item.bought } : item);
    setShoppingList(newList);
    localStorage.setItem('sano_real_list_v3', JSON.stringify(newList));
  };

  const removeFromShoppingList = (name: string) => {
    const newList = shoppingList.filter(i => i.name !== name);
    setShoppingList(newList);
    localStorage.setItem('sano_real_list_v3', JSON.stringify(newList));
  };

  const clearShoppingList = () => {
    setShoppingList([]);
    localStorage.removeItem('sano_real_list_v3');
  };

  if (!isInitialized) return null;
  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pt-16 max-w-lg mx-auto bg-stone-50 shadow-2xl overflow-hidden relative border-x border-stone-200">
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-stone-200 py-3 px-4 max-w-lg mx-auto">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveView('dashboard')}>
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
            <h1 className="text-xl font-bold text-stone-800 tracking-tight">Sano & Real</h1>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setActiveView('chat')} className={`p-1.5 transition-colors rounded-full ${activeView === 'chat' ? 'bg-emerald-50 text-emerald-600' : 'text-stone-400'}`}>
              <MessageCircleCode size={22} />
            </button>
            <button onClick={() => setActiveView('profile')} className={`p-1.5 transition-colors rounded-full border-2 ${activeView === 'profile' ? 'border-emerald-600 bg-emerald-50 text-emerald-600' : 'border-transparent bg-stone-100 text-stone-500'}`}>
              <UserCircle size={22} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-8 mt-12 overflow-y-auto min-h-[calc(100vh-140px)] no-scrollbar">
        {activeView === 'dashboard' && (
          <Dashboard 
            user={user} 
            history={history} 
            weightHistory={weightHistory}
            dailyMeals={dailyMeals}
            onAddMeal={addMeal}
            waterIntake={waterIntake}
            onUpdateWater={(val) => setWaterIntake(prev => Math.max(0, prev + val))}
            onScanRequest={() => setActiveView('scanner')} 
            onUpgrade={() => setActiveView('profile')} 
            onViewDetail={(res) => { setSelectedHistoryResult(res); setActiveView('scanner'); }}
          />
        )}
        {activeView === 'scanner' && <Scanner onResult={addToHistory} initialResult={selectedHistoryResult} onCloseDetail={() => setSelectedHistoryResult(null)} history={history} onAddIngredients={addToShoppingList} />}
        {activeView === 'planner' && <MealPlanner user={user} onAddIngredients={addToShoppingList} onSearchRecipe={(q) => { setPrefilledSearch(q); setActiveView('recipes'); }} />}
        {activeView === 'chat' && <ChatAssistant />}
        {activeView === 'recipes' && <Recipes favorites={favorites} onToggleFavorite={toggleFavorite} shoppingList={shoppingList} onAddToList={addToShoppingList} onToggleItem={toggleShoppingItem} onRemoveFromList={removeFromShoppingList} onClearList={clearShoppingList} isPremium={!!user.isPremium} prefilledSearch={prefilledSearch} onClearPrefilled={() => setPrefilledSearch('')} />}
        {activeView === 'education' && <Education />}
        {activeView === 'profile' && <Profile user={user} weightHistory={weightHistory} onUpdate={updateProfile} onLogout={handleLogout} onUpgrade={() => setActiveView('profile')} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass-morphism border-t border-stone-200 px-6 py-4 z-50 max-w-lg mx-auto rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center max-w-md mx-auto">
          <NavItem isActive={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<Home size={22} />} label="Inicio" />
          <NavItem isActive={activeView === 'planner'} onClick={() => setActiveView('planner')} icon={<CalendarDays size={22} />} label="Plan" />
          <div className="flex flex-col items-center -mt-14">
            <button onClick={() => { setSelectedHistoryResult(null); setActiveView('scanner'); }} className="bg-emerald-600 text-white p-5 rounded-full shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all transform hover:scale-105 border-4 border-white">
              <Camera size={28} />
            </button>
          </div>
          <NavItem isActive={activeView === 'recipes'} onClick={() => setActiveView('recipes')} icon={<UtensilsCrossed size={22} />} label="Cocina" />
          <NavItem isActive={activeView === 'education'} onClick={() => setActiveView('education')} icon={<BookOpen size={22} />} label="Guía" />
        </div>
      </nav>
    </div>
  );
};

const NavItem = ({ isActive, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`flex flex-col items-center transition-all ${isActive ? 'text-emerald-700 font-bold scale-110' : 'text-stone-400'}`}>
    {icon}
    <span className="text-[10px] mt-1 uppercase">{label}</span>
  </button>
);

export default App;
