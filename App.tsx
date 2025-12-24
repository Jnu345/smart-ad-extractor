
import React, { useState } from 'react';
import { Camera, Upload, Loader2, Send, CheckCircle, RefreshCcw, FileJson, MessageCircle } from 'lucide-react';
import { AdData, AppStage } from './types';
import { analyzeAdImage, refineAdData } from './services/geminiService';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('upload');
  const [image, setImage] = useState<string | null>(null);
  const [adData, setAdData] = useState<AdData | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      const cleanBase64 = base64.split(',')[1];
      setImage(base64);
      setStage('analyzing');
      
      try {
        const result = await analyzeAdImage(cleanBase64);
        setAdData(result.data);
        setQuestions(result.questions);
        setStage(result.questions.length > 0 ? 'refining' : 'result');
      } catch (error) {
        console.error("Analysis failed", error);
        alert("خطا در تحلیل تصویر. لطفا دوباره تلاش کنید.");
        setStage('upload');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRefine = async () => {
    if (!adData || !userAnswer || questions.length === 0) return;
    
    const currentQuestion = questions[0];
    setIsSubmitting(true);
    try {
      const result = await refineAdData(adData, currentQuestion, userAnswer);
      setAdData(result.data);
      setQuestions(result.questions);
      setUserAnswer('');
      if (result.questions.length === 0) {
        setStage('result');
      }
    } catch (error) {
      console.error("Refinement failed", error);
      alert("خطا در پردازش پاسخ. مجدداً تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setStage('upload');
    setImage(null);
    setAdData(null);
    setQuestions([]);
    setUserAnswer('');
  };

  const currentQuestion = questions[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-['Vazirmatn']">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Camera size={22} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">هوش مصنوعی استخراج آگهی</h1>
          </div>
          {stage !== 'upload' && (
            <button 
              onClick={reset}
              className="text-sm font-bold text-slate-500 hover:text-red-500 flex items-center gap-1 transition-colors bg-slate-100 px-3 py-2 rounded-lg"
            >
              <RefreshCcw size={16} />
              شروع مجدد
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Stage: Upload */}
        {stage === 'upload' && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-full max-w-md bg-white border-2 border-dashed border-slate-300 rounded-3xl p-12 hover:border-indigo-500 transition-all group cursor-pointer relative shadow-sm hover:shadow-xl">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Upload className="text-indigo-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-800">تصویر کالا را آپلود کنید</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                عامل هوشمند ما با بررسی عکس، مشخصات فنی و ظاهری محصول را برای آگهی شما استخراج می‌کند.
              </p>
            </div>
          </div>
        )}

        {/* Stage: Analyzing */}
        {stage === 'analyzing' && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <Camera className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mt-8 text-slate-800">درحال اسکن تصویر...</h3>
            <p className="text-slate-500 mt-2">استخراج ویژگی‌های محصول توسط بینایی ماشین</p>
          </div>
        )}

        {/* Stage: Refining / Result */}
        {(stage === 'refining' || stage === 'result') && adData && (
          <div className="grid md:grid-cols-2 gap-8 items-start">
            
            {/* Right Side: Visual & Interaction */}
            <div className="space-y-6 order-1 md:order-2">
              {image && (
                <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm p-2">
                  <img src={image} alt="Product" className="w-full h-auto object-cover rounded-2xl max-h-80" />
                </div>
              )}

              {stage === 'refining' && currentQuestion && (
                <div className="bg-indigo-600 text-white rounded-3xl p-6 shadow-xl shadow-indigo-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <MessageCircle size={120} />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4 opacity-80">
                      <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2 py-1 rounded">سوال هوش مصنوعی</span>
                      <span className="text-xs font-medium bg-indigo-400/30 px-2 py-1 rounded">
                        {questions.length} سوال باقی‌مانده
                      </span>
                    </div>
                    
                    <h4 className="text-xl font-bold leading-snug mb-6 drop-shadow-sm">
                      {currentQuestion}
                    </h4>

                    <div className="bg-white rounded-2xl p-2 flex flex-col gap-2">
                      <textarea 
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleRefine();
                          }
                        }}
                        placeholder="پاسخ خود را اینجا بنویسید..."
                        className="w-full bg-transparent border-none p-3 text-slate-800 text-sm focus:ring-0 outline-none min-h-[80px] resize-none"
                      />
                      <button 
                        onClick={handleRefine}
                        disabled={isSubmitting || !userAnswer.trim()}
                        className="bg-indigo-600 text-white w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-50 shadow-md"
                      >
                        {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <><Send size={18} /> ارسال پاسخ</>}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Left Side: Extracted Data */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden order-2 md:order-1">
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <FileJson size={18} className="text-indigo-600" />
                  اطلاعات آگهی
                </h3>
                {stage === 'result' && (
                  <div className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 px-3 py-1 rounded-full border border-green-100">
                    <CheckCircle size={16} /> تکمیل شد
                  </div>
                )}
              </div>

              <div className="p-6 space-y-5">
                {Object.entries(adData).map(([key, value]) => (
                  <div key={key} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{key}</span>
                      {!value && <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>}
                    </div>
                    <div className={`text-sm py-2 transition-colors ${value ? "text-slate-800 font-bold" : "text-slate-300 italic"}`}>
                      {value || "در انتظار پاسخ شما..."}
                    </div>
                    <div className="h-[1px] bg-slate-100 group-last:hidden"></div>
                  </div>
                ))}
              </div>

              {stage === 'result' && (
                <div className="p-6 pt-0">
                  <div className="bg-slate-900 rounded-2xl p-4 overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-500">OUTPUT.JSON</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(adData, null, 2));
                          alert("JSON کپی شد!");
                        }}
                        className="text-[10px] text-indigo-400 hover:text-white uppercase font-bold"
                      >
                        Copy JSON
                      </button>
                    </div>
                    <pre className="text-indigo-300 text-[11px] leading-relaxed overflow-auto scrollbar-hide max-h-40">
                      {JSON.stringify(adData, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default App;
