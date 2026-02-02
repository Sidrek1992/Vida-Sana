
import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, Trophy, History, ArrowRight, ShieldCheck, Camera, Droplets, Target, LineChart as ChartIcon, Crown, CheckCircle2, Zap, Plus, Minus, Info, RefreshCw, Award, Heart, Star, Coffee, Utensils, Apple, Moon, Leaf, Flame, Lightbulb } from 'lucide-react';
import { ScanResult, UserProfile, WeightLog, DailyMeal } from '../types';
import { getDailyChallenge, rateDailyIntake } from '../services/geminiService';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface DashboardProps {
  user: UserProfile;
  history: ScanResult[];
  weightHistory: WeightLog[];
  dailyMeals: DailyMeal[];
  onAddMeal: (meal: DailyMeal) => void;
  waterIntake: number;
  onUpdateWater: (val: number) => void;
  onScanRequest: () => void;
  onUpgrade: () => void;
  onViewDetail: (result: ScanResult) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, history, weightHistory, dailyMeals, onAddMeal, waterIntake, onUpdateWater, onScanRequest, onUpgrade, onViewDetail }) => {
  const [dailyData, setDailyData] = useState<{ challenge: string, tip: string, icon: string } | null>(null);
  const [dayScore, setDayScore] = useState<{ score: number, feedback: string, suggestion: string } | null>(null);
  const [loadingScore, setLoadingScore] = useState(false);
  const [mealInput, setMealInput] = useState('');
  const [mealType, setMealType] = useState<DailyMeal['type']>('breakfast');
  const [challengeDone, setChallengeDone] = useState(false);

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        const data = await getDailyChallenge(user.goal);
        setDailyData(data);
      } catch (e) { console.error(e); }
    };
    fetchChallenge();
  }, [user.goal]);

  useEffect(() => {
    if (dailyMeals.length > 0) {
      const fetchScore = async () => {
        setLoadingScore(true);
        try {
          const res = await rateDailyIntake(dailyMeals);
          setDayScore(res);
        } catch (e) { console.error(e); }
        finally { setLoadingScore(false); }
      };
      const timer = setTimeout(fetchScore, 1000);
      return () => clearTimeout(timer);
    }
  }, [dailyMeals]);

  const bmi = useMemo(() => {
    const heightInMeters = user.height / 100;
    return (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
  }, [user.weight, user.height]);

  const handleLogMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealInput.trim()) return;
    onAddMeal({ type: mealType, description: mealInput, timestamp: Date.now() });
    setMealInput('');
  };

  const weightProgressData = useMemo(() => {
    return weightHistory.map(log => ({ 
      date: new Date(log.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }), 
      weight: log.weight 
    }));
  }, [weightHistory]);

  return (
    <div className="space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Header Profile Section */}
      <div className={`bg-gradient-to-br ${user.isPremium ? 'from-stone-800 to-stone-900 shadow-stone-200' : 'from-emerald-600 to-emerald-800 shadow-emerald-100'} rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden`}>
        {user.isPremium && (
          <div className="absolute top-4 right-4 bg-amber-400 text-amber-950 px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-1 shadow-lg">
            <Crown size={12} /> PRO ACTIVE
          </div>
        )}
        <h2 className="text-2xl font-bold">¡Hola, {user.name}!</h2>
        <p className="text-emerald-100 text-sm opacity-90 mb-4">Meta: {user.goal === 'lose_weight' ? 'Bajar de peso' : user.goal === 'gain_muscle' ? 'Músculo Limpio' : 'Salud Óptima'}</p>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/20">
            <p className="text-[10px] font-black text-emerald-200 uppercase mb-1">Noble Score</p>
            <p className="text-xl font-black">{dayScore?.score || '--'}/100</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm border border-white/20">
            <p className="text-[10px] font-black text-emerald-200 uppercase mb-1">IMC actual</p>
            <p className="text-xl font-black">{bmi}</p>
          </div>
        </div>
      </div>

      {/* Daily Challenge Card */}
      {dailyData && (
        <section className={`p-6 rounded-[2.5rem] border-2 transition-all ${challengeDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-stone-100 text-stone-800'}`}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${challengeDone ? 'bg-white/20' : 'bg-emerald-100 text-emerald-600'}`}>
                <Zap size={20} />
              </div>
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest">Reto Diario</h4>
                <p className={`text-lg font-bold leading-tight ${challengeDone ? 'text-white' : 'text-stone-800'}`}>{dailyData.challenge}</p>
              </div>
            </div>
            {!challengeDone && (
              <button onClick={() => setChallengeDone(true)} className="text-[10px] font-black bg-emerald-600 text-white px-3 py-2 rounded-xl shadow-lg shadow-emerald-100 active:scale-95 transition-all">
                COMPLETAR
              </button>
            )}
            {challengeDone && <Trophy className="text-amber-300" />}
          </div>
          <div className={`p-3 rounded-2xl flex items-center gap-3 text-xs ${challengeDone ? 'bg-white/10 text-emerald-50' : 'bg-stone-50 text-stone-500'}`}>
            <Lightbulb size={16} className={challengeDone ? 'text-amber-200' : 'text-amber-400'} />
            <p>{dailyData.tip}</p>
          </div>
        </section>
      )}

      {/* Daily Meal Logger */}
      <section className="bg-white p-6 rounded-[2.5rem] border border-stone-100 shadow-sm">
        <h3 className="font-bold text-stone-800 flex items-center gap-2 mb-4">
          <Utensils size={18} className="text-emerald-600" />
          Bitácora Nutricional
        </h3>
        <form onSubmit={handleLogMeal} className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <MealTypeBtn active={mealType === 'breakfast'} icon={<Coffee size={14}/>} label="Desayuno" onClick={() => setMealType('breakfast')} />
            <MealTypeBtn active={mealType === 'lunch'} icon={<Utensils size={14}/>} label="Comida" onClick={() => setMealType('lunch')} />
            <MealTypeBtn active={mealType === 'snack'} icon={<Apple size={14}/>} label="Snack" onClick={() => setMealType('snack')} />
            <MealTypeBtn active={mealType === 'dinner'} icon={<Moon size={14}/>} label="Cena" onClick={() => setMealType('dinner')} />
          </div>
          <div className="relative">
            <input 
              type="text" 
              value={mealInput}
              onChange={(e) => setMealInput(e.target.value)}
              placeholder="Ej: Salmón con espárragos y quinoa"
              className="w-full bg-stone-50 border border-stone-100 rounded-2xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
            <button type="submit" className="absolute right-2 top-2 bg-emerald-600 text-white p-2 rounded-xl shadow-lg shadow-emerald-100">
              <Plus size={18} />
            </button>
          </div>
        </form>

        {dailyMeals.length > 0 && (
          <div className="mt-6 space-y-3 animate-in fade-in zoom-in-95">
            <div className={`p-4 rounded-2xl border ${loadingScore ? 'bg-stone-50 border-stone-100' : 'bg-emerald-50 border-emerald-100'}`}>
              {loadingScore ? (
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold animate-pulse">
                  <RefreshCw className="animate-spin" size={14}/> Evaluando nutrición real...
                </div>
              ) : dayScore && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-700 uppercase">Resumen Nutricionista IA</span>
                    <span className="text-lg font-black text-emerald-700">{dayScore.score}% Real</span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed italic">"{dayScore.feedback}"</p>
                </div>
              )}
            </div>
            <div className="grid gap-2">
              {dailyMeals.slice(-3).map((m, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-stone-50 rounded-xl border border-stone-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-emerald-600 shadow-sm">
                      {m.type === 'breakfast' ? <Coffee size={14}/> : m.type === 'lunch' ? <Utensils size={14}/> : <Apple size={14}/>}
                    </div>
                    <span className="text-xs font-bold text-stone-700">{m.description}</span>
                  </div>
                  <span className="text-[10px] font-black text-stone-300 uppercase">{m.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Weight History Chart */}
      <section className="bg-white p-6 rounded-[2.5rem] border border-stone-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-stone-800 flex items-center gap-2">
            <ChartIcon size={18} className="text-emerald-600" />
            Evolución de Peso
          </h3>
          <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
             <span className="text-[10px] font-black uppercase tracking-tighter">{user.weight} KG</span>
          </div>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightProgressData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#a8a29e'}} dy={10} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} hide />
              <Tooltip 
                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '12px' }}
                itemStyle={{ color: '#059669', fontWeight: 'bold' }}
              />
              <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={5} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8, fill: '#059669' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tracking Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-5 rounded-[2.5rem] bg-blue-50 border border-blue-100 text-blue-600 flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2"><Droplets size={20} /><span className="text-sm font-bold">Agua</span></div>
            <div className="flex gap-1">
              <button onClick={() => onUpdateWater(-1)} className="p-1 hover:bg-blue-100 rounded-lg"><Minus size={14}/></button>
              <button onClick={() => onUpdateWater(1)} className="p-1 hover:bg-blue-100 rounded-lg"><Plus size={14}/></button>
            </div>
          </div>
          <div className="text-2xl font-black text-stone-800">{waterIntake} <span className="text-xs font-medium">vasos</span></div>
          <div className="w-full bg-blue-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${Math.min(100, (waterIntake/8)*100)}%` }}></div>
          </div>
        </div>
        <div className="p-5 rounded-[2.5rem] bg-emerald-50 border border-emerald-100 text-emerald-600 flex flex-col gap-3">
          <div className="flex items-center gap-2"><ShieldCheck size={20} /><span className="text-sm font-bold">Scans</span></div>
          <div className="text-2xl font-black text-stone-800">{history.length} <span className="text-xs font-medium">productos</span></div>
          <div className="w-full bg-emerald-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${Math.min(100, (history.filter(h => !h.isUPF).length / Math.max(1, history.length)) * 100)}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MealTypeBtn = ({ active, icon, label, onClick }: any) => (
  <button onClick={onClick} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 border transition-all ${active ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg' : 'bg-white text-stone-400 border-stone-100'}`}>
    {icon} {label}
  </button>
);

export default Dashboard;
