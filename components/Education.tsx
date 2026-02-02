
import React, { useState, useEffect } from 'react';
import { Info, AlertCircle, CheckCircle, HelpCircle, ArrowRight, Search, ShieldAlert, Target, Flame, Zap, RefreshCw, CheckCircle2, XCircle, SearchIcon, Newspaper, ExternalLink, ShieldCheck } from 'lucide-react';
import { getNutritionQuiz, getAdditiveInfo, getHealthNews } from '../services/geminiService';

const Education: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'basics' | 'news' | 'dictionary' | 'quiz'>('basics');
  const [additiveQuery, setAdditiveQuery] = useState('');
  const [additiveData, setAdditiveData] = useState<any>(null);
  const [searchingAdditive, setSearchingAdditive] = useState(false);
  const [quiz, setQuiz] = useState<any>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [news, setNews] = useState<{ title: string, summary: string, url: string }[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);

  useEffect(() => {
    if (activeTab === 'news' && news.length === 0) {
      fetchNews();
    }
  }, [activeTab]);

  const fetchNews = async () => {
    setLoadingNews(true);
    try {
      const data = await getHealthNews();
      setNews(data);
    } catch (err) { console.error(err); }
    finally { setLoadingNews(false); }
  };

  const handleSearchAdditive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!additiveQuery.trim()) return;
    setSearchingAdditive(true);
    setAdditiveData(null);
    try {
      const res = await getAdditiveInfo(additiveQuery);
      setAdditiveData(res);
    } catch (err) { console.error(err); }
    finally { setSearchingAdditive(false); }
  };

  const fetchQuiz = async () => {
    setLoadingQuiz(true);
    setSelectedOption(null);
    try {
      const data = await getNutritionQuiz();
      setQuiz(data);
    } catch (err) { console.error(err); }
    finally { setLoadingQuiz(false); }
  };

  return (
    <div className="space-y-8 pb-16">
      <h2 className="text-2xl font-black text-stone-800 tracking-tight">Guía Real</h2>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        <TabButton active={activeTab === 'basics'} onClick={() => setActiveTab('basics')} label="Básicos" />
        <TabButton active={activeTab === 'news'} onClick={() => setActiveTab('news')} label="Alertas" />
        <TabButton active={activeTab === 'dictionary'} onClick={() => setActiveTab('dictionary')} label="Aditivos" />
        <TabButton active={activeTab === 'quiz'} onClick={() => setActiveTab('quiz')} label="Quiz" />
      </div>

      {activeTab === 'basics' && (
        <div className="space-y-6 animate-in slide-in-from-left-4">
          <section className="grid gap-4">
            <InfoCard title="Clasificación NOVA" content="Nivel 1 (Natural) al 4 (Ultraprocesado con aditivos)." color="emerald" icon={<Target size={18}/>} />
            <InfoCard title="Harinas Refinadas" content="Trigo blanco, maicena... causan picos de azúcar e inflamación." color="red" icon={<ShieldAlert size={18}/>} />
            <InfoCard title="Aceites Vegetales" content="Girasol, palma o colza... alto contenido en Omega 6 pro-inflamatorio." color="red" icon={<Flame size={18}/>} />
          </section>
          <div className="bg-stone-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden group">
            <Zap className="text-amber-400 mb-4 group-hover:scale-110 transition-transform" size={24} />
            <p className="text-lg font-bold italic leading-tight relative z-10">"Tu cuerpo no es un cubo de basura. Si no lo puedes pronunciar, no lo deberías tragar."</p>
            <ShieldCheck className="absolute -right-6 -bottom-6 text-white/5 w-32 h-32" />
          </div>
        </div>
      )}

      {activeTab === 'news' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-stone-800 flex items-center gap-2"><Newspaper size={18} className="text-emerald-600" /> Noticias de Salud Real</h3>
            <button onClick={fetchNews} className="text-stone-400 hover:text-emerald-600"><RefreshCw size={16} className={loadingNews ? 'animate-spin' : ''}/></button>
          </div>
          
          {loadingNews ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <RefreshCw className="animate-spin text-emerald-600" size={32} />
              <p className="text-stone-400 text-sm font-bold">Buscando alertas de seguridad alimentaria...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {news.map((item, i) => (
                <div key={i} className="bg-white p-5 rounded-[2rem] border border-stone-100 shadow-sm space-y-3">
                  <h4 className="font-bold text-stone-800 leading-snug">{item.title}</h4>
                  <p className="text-xs text-stone-500 leading-relaxed">{item.summary}</p>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black text-emerald-600 flex items-center gap-1 hover:underline">
                    LEER MÁS EN LA FUENTE <ExternalLink size={10} />
                  </a>
                </div>
              ))}
              {news.length === 0 && <p className="text-center text-stone-400 py-10">No hay alertas recientes disponibles.</p>}
            </div>
          )}
        </div>
      )}

      {activeTab === 'dictionary' && (
        <div className="space-y-6 animate-in slide-in-from-right-4">
          <form onSubmit={handleSearchAdditive} className="relative">
            <input 
              type="text" 
              value={additiveQuery}
              onChange={(e) => setAdditiveQuery(e.target.value)}
              placeholder="Ej: E-621, Nitritos, Carragenanos..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-stone-200 focus:ring-2 focus:ring-emerald-500/20 outline-none font-medium shadow-sm"
            />
            <SearchIcon className="absolute left-4 top-4 text-stone-400" size={20} />
            <button type="submit" className="absolute right-3 top-2 bg-emerald-600 text-white p-2 rounded-xl shadow-lg shadow-emerald-100">
              {searchingAdditive ? <RefreshCw className="animate-spin" size={18}/> : <ArrowRight size={18}/>}
            </button>
          </form>

          {additiveData && (
            <div className={`p-6 rounded-[2.5rem] border shadow-xl animate-in zoom-in-95 ${additiveData.danger === 'high' ? 'bg-red-50 border-red-100' : additiveData.danger === 'medium' ? 'bg-amber-50 border-amber-100' : 'bg-emerald-50 border-emerald-100'}`}>
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-stone-500">Diccionario Real</span>
                <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${additiveData.danger === 'high' ? 'bg-red-200 text-red-700' : 'bg-emerald-200 text-emerald-700'}`}>{additiveData.danger} Risk</span>
              </div>
              <p className="text-sm text-stone-800 leading-relaxed mb-6 font-bold">{additiveData.description}</p>
              <div className="space-y-3">
                <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest flex items-center gap-2"><Search size={12}/> Productos comunes:</p>
                <div className="flex flex-wrap gap-2">
                  {additiveData.commonProducts.map((p: string, i: number) => (
                    <span key={i} className="text-[10px] bg-white px-3 py-1.5 rounded-xl border border-stone-100 font-bold shadow-sm">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="space-y-6 animate-in zoom-in-95 text-center">
          {!quiz ? (
            <div className="py-20 bg-emerald-50 rounded-[2.5rem] border-2 border-dashed border-emerald-200">
               <HelpCircle size={48} className="text-emerald-300 mx-auto mb-4" />
               <h3 className="font-bold text-stone-800 mb-6">¿Cuánto sabes de comida real?</h3>
               <button onClick={fetchQuiz} className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-emerald-200 transition-all active:scale-95">Empezar Quiz IA</button>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-[2.5rem] border border-stone-100 shadow-sm text-left space-y-6">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-black">?</div>
              <h3 className="text-xl font-black text-stone-800 leading-tight">{quiz.question}</h3>
              <div className="grid gap-3">
                {quiz.options.map((opt: string, i: number) => (
                  <button key={i} disabled={selectedOption !== null} onClick={() => setSelectedOption(i)} className={`p-5 rounded-2xl border-2 text-left font-bold transition-all ${selectedOption === i ? (i === quiz.correctIndex ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-red-500 bg-red-50 text-red-700') : 'border-stone-50 bg-stone-50 text-stone-600'}`}>
                    {opt}
                    {selectedOption !== null && i === quiz.correctIndex && <CheckCircle2 className="inline ml-2 text-emerald-500" size={16} />}
                  </button>
                ))}
              </div>
              {selectedOption !== null && (
                <div className="p-6 bg-stone-900 text-white rounded-[2rem] text-sm leading-relaxed animate-in slide-in-from-bottom-4">
                  <p className="text-emerald-400 font-black mb-2 uppercase text-[10px] tracking-widest">Explicación del Experto</p>
                  {quiz.explanation}
                  <button onClick={fetchQuiz} className="w-full mt-6 py-4 bg-emerald-600 rounded-xl font-bold shadow-lg shadow-emerald-900/20 active:scale-95 transition-all">Siguiente Pregunta</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, label }: any) => (
  <button onClick={onClick} className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${active ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg' : 'bg-white text-stone-400 border-stone-100'}`}>{label}</button>
);

const InfoCard = ({ title, content, color, icon }: any) => (
  <div className={`p-5 rounded-[2rem] border shadow-sm transition-transform hover:scale-[1.02] ${color === 'emerald' ? 'bg-emerald-50 border-emerald-100 text-emerald-900' : 'bg-red-50 border-red-100 text-red-900'}`}>
    <div className="flex items-center gap-2 mb-2"><span>{icon}</span><h4 className="font-black text-[10px] uppercase tracking-widest">{title}</h4></div>
    <p className="text-xs font-medium opacity-80 leading-relaxed">{content}</p>
  </div>
);

export default Education;
