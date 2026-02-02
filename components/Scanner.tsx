
import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, AlertTriangle, CheckCircle2, Search, ArrowRight, Sparkles, X, ChevronLeft, ArrowLeftRight, Trophy, ShoppingBasket } from 'lucide-react';
import { analyzeFoodLabel, compareProducts } from '../services/geminiService';
import { ScanResult } from '../types';

interface ScannerProps {
  onResult: (result: ScanResult) => void;
  initialResult?: ScanResult | null;
  onCloseDetail?: () => void;
  history?: ScanResult[];
  onAddIngredients?: (ing: string[]) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onResult, initialResult, onCloseDetail, history = [], onAddIngredients }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [compareItems, setCompareItems] = useState<ScanResult[]>([]);
  const [compareResult, setCompareResult] = useState<{ winner: string, comparison: string, keyFactors: string[] } | null>(null);
  const [comparing, setComparing] = useState(false);
  const [addedToList, setAddedToList] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialResult) {
      setResult(initialResult);
      setImage('HISTORIAL');
    }
  }, [initialResult]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        processImage(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setLoading(true);
    setError(null);
    setAddedToList(false);
    try {
      const scanResultData = await analyzeFoodLabel(base64);
      const finalResult: ScanResult = {
        ...scanResultData,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now()
      };
      setResult(finalResult);
      onResult(finalResult);
    } catch (err) {
      setError('Error al analizar la imagen. Intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToShopping = () => {
    if (result && onAddIngredients) {
      onAddIngredients([result.productName]);
      setAddedToList(true);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setComparisonMode(false);
    setCompareItems([]);
    setCompareResult(null);
    if (onCloseDetail) onCloseDetail();
  };

  if (comparisonMode) {
    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 pb-10">
        <div className="flex items-center gap-3">
          <button onClick={reset} className="p-2 bg-stone-100 rounded-full text-stone-500"><ChevronLeft size={20} /></button>
          <h2 className="text-2xl font-black text-stone-800 tracking-tight">Duelo Real</h2>
        </div>
        {!compareResult ? (
          <div className="space-y-6">
            <div className="bg-emerald-50 p-5 rounded-3xl border border-emerald-100">
               <p className="text-sm font-medium text-emerald-800">Selecciona dos productos para compararlos con IA.</p>
            </div>
            <div className="grid gap-3">
              {history.map(item => (
                <div key={item.id} onClick={() => {
                  if (compareItems.find(i => i.id === item.id)) setCompareItems(prev => prev.filter(i => i.id !== item.id));
                  else if (compareItems.length < 2) setCompareItems(prev => [...prev, item]);
                }} className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex justify-between items-center ${compareItems.find(i => i.id === item.id) ? 'border-emerald-600 bg-emerald-50' : 'border-stone-100 bg-white'}`}>
                  <span className="text-sm font-bold text-stone-800">{item.productName}</span>
                  {compareItems.find(i => i.id === item.id) && <CheckCircle2 size={18} className="text-emerald-600" />}
                </div>
              ))}
            </div>
            <button onClick={async () => {
              setComparing(true);
              const res = await compareProducts(compareItems[0], compareItems[1]);
              setCompareResult(res);
              setComparing(false);
            }} disabled={compareItems.length !== 2 || comparing} className="w-full py-5 bg-stone-900 text-white rounded-[2rem] font-bold disabled:opacity-30 transition-all flex items-center justify-center gap-2">
              {comparing ? <RefreshCw className="animate-spin" size={18} /> : 'INICIAR DUELO'}
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-emerald-600 p-8 rounded-[2.5rem] text-white text-center space-y-2">
              <Trophy size={40} className="mx-auto text-amber-300" />
              <h3 className="text-2xl font-black">{compareResult.winner}</h3>
              <p className="text-sm opacity-80 italic">"{compareResult.comparison}"</p>
            </div>
            <button onClick={() => setCompareResult(null)} className="w-full py-4 bg-stone-100 text-stone-600 rounded-2xl font-bold">Nueva Comparativa</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-stone-800">{initialResult ? 'Detalle Historial' : 'Analizador Real'}</h2>
        {!initialResult && <button onClick={() => setComparisonMode(true)} className="p-2 bg-emerald-50 text-emerald-600 rounded-full"><ArrowLeftRight size={20} /></button>}
      </div>

      {!image && (
        <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-stone-200 rounded-[2.5rem] aspect-[4/3] flex flex-col items-center justify-center bg-white cursor-pointer hover:border-emerald-500 transition-all shadow-inner group">
          <Camera size={56} className="text-stone-300 group-hover:text-emerald-600 mb-4" />
          <p className="font-bold text-stone-400 group-hover:text-emerald-700">Subir foto de etiqueta</p>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center py-20 gap-4">
          <RefreshCw className="animate-spin text-emerald-600" size={48} />
          <p className="font-bold text-stone-600 text-center">Gemini analizando ingredientes...</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className={`p-8 rounded-[2.5rem] border shadow-xl ${result.isUPF ? 'border-red-100 bg-red-50/50' : 'border-emerald-100 bg-emerald-50/50'}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-black text-stone-900 leading-tight">{result.productName}</h3>
                <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase ${result.isUPF ? 'bg-red-200 text-red-700' : 'bg-emerald-200 text-emerald-700'}`}>
                  {result.isUPF ? 'Ultraprocesado' : 'Comida Real'}
                </span>
              </div>
              <div className="text-4xl font-black">{result.healthScore}</div>
            </div>
            <p className="text-stone-700 text-sm mb-6 leading-relaxed">{result.analysis}</p>
            
            <div className="flex gap-2">
              {!result.isUPF && !addedToList && (
                <button onClick={handleAddToShopping} className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-emerald-100 transition-all active:scale-95">
                  <ShoppingBasket size={18} /> AÑADIR A LA LISTA
                </button>
              )}
              {addedToList && (
                <div className="w-full flex items-center justify-center gap-2 bg-stone-800 text-white py-3 rounded-2xl font-bold">
                  <CheckCircle2 size={18} /> PRODUCTO EN LISTA
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-stone-100 shadow-sm">
            <h4 className="font-bold mb-4 flex items-center gap-2"><Search size={18} className="text-emerald-600" /> Ingredientes</h4>
            <div className="flex flex-wrap gap-2">
              {result.ingredientsFound.map((ing, i) => (
                <span key={i} className="text-[11px] font-bold bg-stone-50 text-stone-600 px-3 py-1.5 rounded-xl border border-stone-100">{ing}</span>
              ))}
            </div>
          </div>

          <button onClick={reset} className="w-full py-5 bg-stone-900 text-white rounded-[2rem] font-bold">Volver</button>
        </div>
      )}
    </div>
  );
};

export default Scanner;
