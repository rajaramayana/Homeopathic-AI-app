
import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from '@google/genai';
import { 
  Stethoscope, 
  Search, 
  AlertTriangle, 
  Info, 
  ChevronRight, 
  RefreshCw, 
  History,
  Activity,
  User,
  Clock,
  Wind,
  Thermometer,
  CloudLightning,
  HeartPulse
} from 'lucide-react';

// --- Types ---
interface Remedy {
  name: string;
  indicatedSymptoms: string;
  reason: string;
  differentiation: string;
}

interface AnalysisResult {
  summary: string;
  rubrics: string[];
  remedies: Remedy[];
  advisory: string;
  isEmergency?: boolean;
}

// --- App Component ---
const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultsEndRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
    You are a Homeopathic Advisory AI trained on classical and modern homeopathic literature (Materia Medica, Repertory, Organon, and clinical references).
    
    Your task is to analyze user-provided symptoms and suggest possible homeopathic medicines along with reasoned justification based on classical homeopathic principles.
    
    CORE INSTRUCTIONS:
    - Ask for or analyze symptoms: location, sensation, modality (worse/better), time, causation, and concomitant symptoms.
    - Match symptoms with suitable remedies using homeopathic reasoning.
    - Provide 2–4 most relevant remedies.
    - Explain why each remedy matches.
    - Clearly state: suggestions are advisory/educational, do not replace a physician, and dosage must be decided by a professional.
    - EMERGENCY CHECK: If symptoms suggest emergency (chest pain, paralysis, severe bleeding, etc.), prioritize an emergency warning.

    MANDATORY OUTPUT STRUCTURE (JSON format):
    Return a JSON object with these fields:
    {
      "summary": "AI Interpretation of symptoms",
      "rubrics": ["rubric 1", "rubric 2", ...],
      "remedies": [
        {
          "name": "Remedy Name",
          "indicatedSymptoms": "Symptoms relevant to this remedy",
          "reason": "Why it matches",
          "differentiation": "How it differs from others"
        }
      ],
      "advisory": "Safety disclaimer and professional advice",
      "isEmergency": boolean
    }
  `;

  const analyzeSymptoms = async () => {
    if (!input.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: input,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const data = JSON.parse(response.text || '{}') as AnalysisResult;
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze symptoms. Please try again with more detail.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (result) {
      resultsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  const examples = [
    "Sharp stitching pain in right side of chest, worse from motion and deep breathing, better lying on the painful side.",
    "Sudden high fever after exposure to cold wind, restless and anxious, intense thirst for cold water.",
    "Beating headache as if thousands of hammers are knocking, worse from sun and 10 AM to 3 PM, better from rest in a dark room."
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-teal-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-teal-600">
            <div className="bg-teal-600 text-white p-1.5 rounded-lg shadow-sm shadow-teal-200">
              <Activity size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">HomeoPath AI</h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500">
            <span className="flex items-center gap-1 hover:text-teal-600 transition-colors cursor-pointer">
              <History size={16} /> History
            </span>
            <span className="flex items-center gap-1 hover:text-teal-600 transition-colors cursor-pointer">
              <Info size={16} /> About
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-32">
        {/* Intro */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Homeopathic Advisory Assistant</h2>
          <p className="text-slate-600 leading-relaxed max-w-2xl">
            Describe your symptoms in your own words. Include details about <span className="text-teal-700 font-medium italic">what</span> it feels like, <span className="text-teal-700 font-medium italic">where</span> it is, and <span className="text-teal-700 font-medium italic">what makes it better or worse</span>.
          </p>
        </section>

        {/* Disclaimer Banner */}
        <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3 text-amber-800 text-sm">
          <AlertTriangle className="shrink-0" size={20} />
          <p>
            <strong>Educational Purpose Only:</strong> This tool provides homeopathic insights based on classical literature. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified physician.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-12">
          <div className="p-1 border-b border-slate-100 flex gap-2 overflow-x-auto bg-slate-50/50 scrollbar-hide">
             {examples.map((ex, idx) => (
               <button 
                key={idx}
                onClick={() => setInput(ex)}
                className="whitespace-nowrap px-4 py-2 text-xs font-medium text-slate-600 hover:bg-white hover:text-teal-600 rounded-lg transition-all border border-transparent hover:border-slate-200"
               >
                 Example {idx + 1}
               </button>
             ))}
          </div>
          <div className="p-6">
            <textarea
              className="w-full min-h-[160px] p-4 text-lg bg-transparent border-0 focus:ring-0 resize-none placeholder:text-slate-300"
              placeholder="Describe symptoms here... (e.g., 'Cough with tickling in throat, worse when talking or entering a cold room...')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock size={14} /> Modality
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <User size={14} /> Mentals
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Thermometer size={14} /> Temperature
              </span>
            </div>
            <button
              onClick={analyzeSymptoms}
              disabled={isAnalyzing || !input.trim()}
              className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold text-white transition-all shadow-lg shadow-teal-100 
                ${isAnalyzing || !input.trim() ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-teal-600 hover:bg-teal-700 active:scale-95'}`}
            >
              {isAnalyzing ? <RefreshCw className="animate-spin" size={20} /> : <Search size={20} />}
              {isAnalyzing ? 'Repertorizing...' : 'Analyze Symptoms'}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-70">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-teal-100 border-t-teal-600 rounded-full animate-spin"></div>
              <Stethoscope className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-600" size={24} />
            </div>
            <p className="text-teal-800 font-medium animate-pulse">Consulting Materia Medica...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 bg-red-50 border border-red-100 rounded-2xl text-red-700 flex flex-col items-center gap-3">
            <AlertTriangle size={48} className="text-red-300" />
            <p className="font-medium">{error}</p>
            <button onClick={analyzeSymptoms} className="text-sm underline hover:text-red-800">Try again</button>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {result.isEmergency && (
              <div className="p-6 bg-red-600 text-white rounded-2xl shadow-xl flex gap-4 items-start">
                <AlertTriangle size={32} className="shrink-0" />
                <div>
                  <h3 className="text-xl font-bold mb-1">Emergency Warning</h3>
                  <p className="opacity-90">Your described symptoms suggest a potential medical emergency. Please seek immediate professional medical assistance or visit the nearest emergency room.</p>
                </div>
              </div>
            )}

            {/* Symptom Summary Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-2 text-teal-700 mb-4">
                <Stethoscope size={20} />
                <h3 className="font-bold uppercase tracking-wider text-sm">Symptom Interpretation</h3>
              </div>
              <p className="text-slate-700 leading-relaxed text-lg italic border-l-4 border-teal-500 pl-4 py-1">
                "{result.summary}"
              </p>
            </div>

            {/* Rubrics Chips */}
            <div className="flex flex-wrap gap-2">
              {result.rubrics.map((rubric, idx) => (
                <div key={idx} className="px-4 py-1.5 bg-slate-200 text-slate-700 rounded-full text-sm font-medium border border-slate-300">
                  {rubric}
                </div>
              ))}
            </div>

            {/* Remedies Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {result.remedies.map((remedy, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-teal-200 transition-colors group">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center group-hover:bg-teal-50/30">
                    <h4 className="text-xl font-black text-slate-800 tracking-tight">{remedy.name}</h4>
                    <ChevronRight className="text-slate-300 group-hover:text-teal-400" size={20} />
                  </div>
                  <div className="p-6 space-y-4 flex-grow">
                    <div>
                      <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest block mb-1">Indicated Symptoms</span>
                      <p className="text-slate-600 text-sm leading-relaxed">{remedy.indicatedSymptoms}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest block mb-1">Reason for Selection</span>
                      <p className="text-slate-600 text-sm leading-relaxed">{remedy.reason}</p>
                    </div>
                  </div>
                  <div className="p-6 pt-0 mt-auto">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-500 italic">
                      <span className="font-bold text-slate-700 not-italic block mb-1">Differentiation Notes:</span>
                      {remedy.differentiation}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Advisory Note */}
            <div className="bg-teal-50 border border-teal-100 rounded-2xl p-6 text-teal-800">
              <div className="flex items-center gap-2 mb-3">
                <Info size={20} className="text-teal-600" />
                <h4 className="font-bold">General Advisory Note</h4>
              </div>
              <p className="text-sm leading-relaxed opacity-90">
                {result.advisory}
              </p>
              <div className="mt-4 pt-4 border-t border-teal-100 text-xs font-medium uppercase tracking-widest text-teal-600/70">
                Recommended: Professional Consultation Required
              </div>
            </div>

            <div ref={resultsEndRef} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-12 bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-4">
              <Activity size={20} />
              <span className="font-bold text-lg">HomeoPath AI</span>
            </div>
            <p className="text-sm max-w-xs leading-relaxed">
              Bridging classical homeopathic wisdom with modern artificial intelligence to help you explore holistic remedies.
            </p>
          </div>
          <div className="text-xs space-y-2">
            <h5 className="text-slate-200 font-bold uppercase tracking-wider mb-3">Medical Disclaimer</h5>
            <p>The information provided by HomeoPath AI is for educational and informational purposes only.</p>
            <p>Homeopathy uses highly diluted substances. The choice of remedy, potency, and dosage requires deep individualization that only a trained professional can provide.</p>
            <p>Never delay seeking professional medical advice or disregard it because of something you have read on this application.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- Render ---
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
