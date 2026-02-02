
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { LogOut, Save, User, Ruler, Weight, Calendar, Mail, CheckCircle, ChevronRight, ShieldCheck, Crown } from 'lucide-react';

interface ProfileProps {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
  onLogout: () => void;
  onUpgrade: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate, onLogout, onUpgrade }) => {
  const [formData, setFormData] = useState<UserProfile>(user);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onUpdate(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="text-center">
        <div className="relative inline-block">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto border-4 border-white shadow-lg">
            <User size={48} />
          </div>
          {user.isPremium && (
            <div className="absolute bottom-0 right-0 bg-amber-400 text-white p-2 rounded-full border-2 border-white">
              <Crown size={18} />
            </div>
          )}
        </div>
        <h2 className="text-2xl font-black text-stone-800 mt-4 tracking-tight">{user.name}</h2>
        <p className="text-stone-500 text-sm">{user.email}</p>
        {user.isPremium && (
          <span className="text-[10px] bg-stone-800 text-stone-200 px-3 py-1 rounded-full font-black mt-2 inline-block">USUARIO PRO</span>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-stone-100 space-y-6">
        <h3 className="text-xs font-black text-stone-400 uppercase tracking-widest mb-2">Tus Datos Físicos</h3>
        
        <div className="grid grid-cols-2 gap-6">
          <ProfileInput 
            label="Peso (kg)" 
            icon={<Weight size={18}/>} 
            value={formData.weight} 
            onChange={(v: number) => setFormData({...formData, weight: v})}
          />
          <ProfileInput 
            label="Altura (cm)" 
            icon={<Ruler size={18}/>} 
            value={formData.height} 
            onChange={(v: number) => setFormData({...formData, height: v})}
          />
        </div>

        <ProfileInput 
          label="Edad" 
          icon={<Calendar size={18}/>} 
          value={formData.age} 
          onChange={(v: number) => setFormData({...formData, age: v})}
        />

        <div className="pt-4 space-y-3">
          <button 
            onClick={handleSave}
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${saved ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100'}`}
          >
            {saved ? <><CheckCircle size={20} /> ¡Guardado!</> : <><Save size={20} /> Guardar Cambios</>}
          </button>
          
          <button 
            onClick={onLogout}
            className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
          >
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </div>

      {!user.isPremium ? (
        <div className="bg-stone-900 rounded-[2.5rem] p-6 text-white overflow-hidden relative">
          <h3 className="text-lg font-bold mb-1">Suscripción Premium</h3>
          <p className="text-stone-400 text-xs mb-4">Acceso ilimitado a nutricionistas en tiempo real y personalización con IA.</p>
          <button 
            onClick={onUpgrade}
            className="bg-emerald-500 text-white text-xs font-black py-2.5 px-6 rounded-xl flex items-center gap-2 hover:bg-emerald-400 transition-colors"
          >
            MEJORAR AHORA <ChevronRight size={14} />
          </button>
          <div className="absolute -right-4 -bottom-4 text-white/5 transform -rotate-12">
            <ShieldCheck size={100} />
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-[2.5rem] p-6 text-amber-900 overflow-hidden relative">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="text-amber-600" />
            <h3 className="text-lg font-bold">Ventajas Pro Activas</h3>
          </div>
          <ul className="text-xs space-y-2 font-medium text-amber-800">
            <li className="flex items-center gap-2"><CheckCircle size={12} /> Modificador de recetas con IA</li>
            <li className="flex items-center gap-2"><CheckCircle size={12} /> Planes de comida ilimitados</li>
            <li className="flex items-center gap-2"><CheckCircle size={12} /> Sin límites de escaneo</li>
          </ul>
          <button 
            onClick={onUpgrade}
            className="mt-4 text-[10px] font-black underline uppercase text-amber-600"
          >
            Gestionar suscripción
          </button>
        </div>
      )}
    </div>
  );
};

const ProfileInput = ({ label, icon, value, onChange }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-stone-400 uppercase tracking-widest ml-1">{label}</label>
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">{icon}</div>
      <input 
        type="number" 
        value={value} 
        onChange={e => onChange(Number(e.target.value))}
        className="w-full pl-11 pr-4 py-3.5 bg-stone-50 border border-stone-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-stone-700 text-sm"
      />
    </div>
  </div>
);

export default Profile;
