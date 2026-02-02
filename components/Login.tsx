
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Leaf, ArrowRight, User, Mail, Calendar, Ruler, Weight, Target } from 'lucide-react';

interface LoginProps {
  onLogin: (user: UserProfile) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    email: '',
    age: 25,
    weight: 70,
    height: 170,
    goal: 'health_only',
    onboardingComplete: true
  });

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(formData);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6 animate-in fade-in duration-700">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-emerald-100 animate-bounce">
            <Leaf size={32} />
          </div>
          <h1 className="text-4xl font-black text-stone-800 tracking-tight">Sano & Real</h1>
          <p className="text-stone-500">Comienza tu viaje hacia una vida sin ultraprocesados.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-stone-100 space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-stone-800 mb-4">Información básica</h2>
              <InputGroup 
                label="Nombre" 
                icon={<User size={18}/>} 
                type="text" 
                value={formData.name} 
                onChange={v => setFormData({...formData, name: v})} 
                placeholder="Tu nombre"
              />
              <InputGroup 
                label="Email" 
                icon={<Mail size={18}/>} 
                type="email" 
                value={formData.email} 
                onChange={v => setFormData({...formData, email: v})} 
                placeholder="email@ejemplo.com"
              />
              <button 
                type="button" 
                onClick={nextStep}
                disabled={!formData.name || !formData.email}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all disabled:opacity-50"
              >
                Continuar <ArrowRight size={18} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-stone-800 mb-4">Tus medidas</h2>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup 
                  label="Edad" 
                  icon={<Calendar size={18}/>} 
                  type="number" 
                  value={formData.age.toString()} 
                  onChange={v => setFormData({...formData, age: Number(v)})} 
                />
                <InputGroup 
                  label="Altura (cm)" 
                  icon={<Ruler size={18}/>} 
                  type="number" 
                  value={formData.height.toString()} 
                  onChange={v => setFormData({...formData, height: Number(v)})} 
                />
              </div>
              <InputGroup 
                label="Peso (kg)" 
                icon={<Weight size={18}/>} 
                type="number" 
                value={formData.weight.toString()} 
                onChange={v => setFormData({...formData, weight: Number(v)})} 
              />
              <div className="flex gap-4">
                <button type="button" onClick={prevStep} className="flex-1 py-4 bg-stone-100 text-stone-600 rounded-2xl font-bold">Atrás</button>
                <button type="button" onClick={nextStep} className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold">Siguiente</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-stone-800 mb-4">¿Cuál es tu meta?</h2>
              <div className="space-y-3">
                <GoalOption 
                  selected={formData.goal === 'lose_weight'} 
                  onClick={() => setFormData({...formData, goal: 'lose_weight'})}
                  label="Perder peso"
                  desc="Eliminar calorías vacías de procesados."
                />
                <GoalOption 
                  selected={formData.goal === 'health_only'} 
                  onClick={() => setFormData({...formData, goal: 'health_only'})}
                  label="Mejorar salud"
                  desc="Reducir inflamación y químicos."
                />
                <GoalOption 
                  selected={formData.goal === 'gain_muscle'} 
                  onClick={() => setFormData({...formData, goal: 'gain_muscle'})}
                  label="Ganar músculo"
                  desc="Alimentación real para entrenar."
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={prevStep} className="flex-1 py-4 bg-stone-100 text-stone-600 rounded-2xl font-bold">Atrás</button>
                <button type="submit" className="flex-[2] py-4 bg-stone-900 text-white rounded-2xl font-bold shadow-lg shadow-stone-200">¡Empezar ahora!</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

const InputGroup = ({ label, icon, type, value, onChange, placeholder }: any) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-stone-500 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">{icon}</div>
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-11 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium text-stone-700"
      />
    </div>
  </div>
);

const GoalOption = ({ selected, onClick, label, desc }: any) => (
  <button 
    type="button" 
    onClick={onClick}
    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${selected ? 'border-emerald-600 bg-emerald-50' : 'border-stone-100 bg-white hover:border-emerald-200'}`}
  >
    <div className="flex justify-between items-center mb-1">
      <span className={`font-bold ${selected ? 'text-emerald-800' : 'text-stone-700'}`}>{label}</span>
      {selected && <Target size={18} className="text-emerald-600" />}
    </div>
    <p className={`text-xs ${selected ? 'text-emerald-600' : 'text-stone-400'}`}>{desc}</p>
  </button>
);

export default Login;
