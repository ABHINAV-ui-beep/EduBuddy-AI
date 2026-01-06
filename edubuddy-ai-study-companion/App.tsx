
import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, View, StudyPlan, Analytics, Subject } from './types';
import { geminiService } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Advanced Features State
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [evaluation, setEvaluation] = useState<string>('');
  const [analytics, setAnalytics] = useState<Analytics>({
    questionsAsked: 0,
    subjectsFocus: {}
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: "Welcome to your Study Suite! I'm EduBuddy. I can help you with ANY subject you're learning. \n\nWhat would you like to study today?",
      timestamp: Date.now(),
    }]);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const text = input.trim();
    
    const userMsg: Message = { id: uuidv4(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    setAnalytics(prev => ({
      ...prev,
      questionsAsked: prev.questionsAsked + 1
    }));

    try {
      const history = (messages || []).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      const aiText = await geminiService.getChatResponse(history, text);
      setMessages(prev => [...prev, { id: uuidv4(), role: 'assistant', content: aiText, timestamp: Date.now() }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { id: uuidv4(), role: 'assistant', content: "I'm sorry, I'm having trouble connecting to my brain right now. Try again?", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const createPlan = async () => {
    if (!input.trim() && !plan) return;
    setIsLoading(true);
    try {
      const newPlan = await geminiService.generateStudyPlan(input || "General study session");
      setPlan(newPlan);
      setInput('');
    } catch (e) { 
      console.error(e); 
    } finally { 
      setIsLoading(false); 
    }
  };

  const runEvaluation = async () => {
    if ((messages || []).length < 2) return;
    setIsLoading(true);
    try {
      const history = (messages || []).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      const evalText = await geminiService.evaluateProgress(history);
      setEvaluation(evalText);
    } catch (e) { 
      console.error(e); 
    } finally { 
      setIsLoading(false); 
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 flex-shrink-0">
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white">
            <i className="fa-solid fa-graduation-cap"></i>
          </div>
          <h1 className="font-bold text-slate-800 tracking-tight">EduBuddy AI</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => setActiveView('chat')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeView === 'chat' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <i className="fa-solid fa-message mr-3 w-5"></i>
            <span className="font-semibold text-sm">Tutor Chat</span>
          </button>
          <button 
            onClick={() => setActiveView('planner')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeView === 'planner' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <i className="fa-solid fa-calendar-check mr-3 w-5"></i>
            <span className="font-semibold text-sm">Study Planner</span>
          </button>
          <button 
            onClick={() => setActiveView('progress')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${activeView === 'progress' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <i className="fa-solid fa-chart-line mr-3 w-5"></i>
            <span className="font-semibold text-sm">My Progress</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50">
        
        {/* Mobile Nav Top */}
        <div className="md:hidden bg-white border-b p-4 flex justify-between items-center shadow-sm z-30">
           <span className="font-bold text-indigo-600 uppercase text-xs tracking-widest">{activeView} Mode</span>
           <div className="flex space-x-4">
              <button onClick={() => setActiveView('chat')} className={activeView === 'chat' ? 'text-indigo-600' : 'text-slate-400'}><i className="fa-solid fa-message"></i></button>
              <button onClick={() => setActiveView('planner')} className={activeView === 'planner' ? 'text-indigo-600' : 'text-slate-400'}><i className="fa-solid fa-calendar"></i></button>
              <button onClick={() => setActiveView('progress')} className={activeView === 'progress' ? 'text-indigo-600' : 'text-slate-400'}><i className="fa-solid fa-chart-pie"></i></button>
           </div>
        </div>

        {/* Dynamic View Rendering */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-4xl mx-auto p-4 md:p-8">
            
            {activeView === 'chat' && (
              <div className="flex flex-col space-y-6 pb-4">
                {(messages || []).map(m => <ChatMessage key={m.id} message={m} />)}
                {isLoading && (
                  <div className="text-slate-400 text-sm animate-pulse flex items-center bg-white w-fit px-4 py-2 rounded-full shadow-sm border border-slate-100">
                    <i className="fa-solid fa-brain mr-2 text-indigo-500"></i> Thinking...
                  </div>
                )}
              </div>
            )}

            {activeView === 'planner' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100">
                  <h2 className="text-2xl font-bold mb-2">Study Plan Generator</h2>
                  <p className="opacity-80 mb-6">Tell me what you're studying for to get a custom schedule.</p>
                  <div className="flex space-x-2">
                    <input 
                      className="flex-1 bg-indigo-700/40 border border-indigo-400/30 rounded-xl px-4 py-3 placeholder:text-white/50 outline-none focus:bg-indigo-700/60 transition-all text-white"
                      placeholder="e.g. Geography Project, Spanish Vocab, or Calculus Test..."
                      value={input}
                      onChange={e => setInput(e.target.value)}
                    />
                    <button onClick={createPlan} className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-lg">
                      {isLoading ? 'Wait...' : 'Create Plan'}
                    </button>
                  </div>
                </div>

                {plan && (
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800">{plan.title}</h3>
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-bold uppercase tracking-wider">Plan Ready</span>
                    </div>
                    <div className="p-6 space-y-4">
                      {(plan.tasks || []).map((t, idx) => (
                        <div key={idx} className="flex items-start group">
                          <div className="w-20 font-bold text-indigo-600 text-sm mt-1">{t.time}</div>
                          <div className="flex-1 bg-slate-50 p-4 rounded-xl group-hover:bg-indigo-50 transition-colors text-slate-700 text-sm border border-transparent group-hover:border-indigo-100">
                            {t.activity}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-6 bg-indigo-50/50 border-t border-indigo-100">
                      <h4 className="text-xs font-bold text-indigo-800 uppercase mb-3">EduBuddy's Success Tips</h4>
                      <ul className="space-y-2">
                        {(plan.tips || []).map((tip, i) => (
                          <li key={i} className="text-sm text-slate-600 flex items-center">
                            <i className="fa-solid fa-lightbulb text-amber-400 mr-2"></i> {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeView === 'progress' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
                    <div className="text-3xl font-bold text-indigo-600 mb-1">{(analytics?.questionsAsked || 0)}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Questions Asked</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
                    <div className="text-3xl font-bold text-emerald-600 mb-1">
                      {analytics?.questionsAsked > 0 ? "Active" : "New"}
                    </div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Learning Status</div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
                    <div className="text-3xl font-bold text-amber-600 mb-1">{(messages || []).length > 5 ? '🔥' : '🌱'}</div>
                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Effort Level</div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-8">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">AI Study Evaluation</h3>
                      <p className="text-sm text-slate-400">Personalized feedback based on your recent activity.</p>
                    </div>
                    <button 
                      onClick={runEvaluation} 
                      disabled={(messages || []).length < 2 || isLoading}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold disabled:opacity-50"
                    >
                      {isLoading ? 'Analyzing...' : 'Refresh Eval'}
                    </button>
                  </div>
                  
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 min-h-[100px] flex items-center justify-center italic text-slate-600">
                    {evaluation || ((messages || []).length < 2 
                      ? "Start chatting with me to get your first evaluation!" 
                      : "Click 'Refresh Eval' to see how you're doing.")}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Chat Input Area - Anchored at the bottom of Main */}
        {activeView === 'chat' && (
          <div className="bg-slate-50 border-t border-slate-200 p-4 z-40">
            <div className="max-w-3xl mx-auto">
              <div className="bg-indigo-50/50 rounded-2xl shadow-sm border border-indigo-100 p-1.5 flex items-center focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-300 focus-within:bg-white transition-all">
                <input 
                  className="flex-1 px-4 py-3 bg-transparent outline-none text-slate-900 text-base placeholder:text-slate-400 font-medium" 
                  placeholder="Ask a question about any school subject..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                />
                <button 
                  onClick={handleSend} 
                  disabled={!input.trim() || isLoading}
                  className="bg-indigo-600 text-white w-12 h-12 rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center disabled:bg-slate-200 disabled:text-slate-400 shadow-sm"
                >
                  <i className="fa-solid fa-paper-plane"></i>
                </button>
              </div>
              <p className="text-center text-[10px] text-slate-400 mt-2 font-medium tracking-tight">
                EduBuddy is your all-in-one AI tutor for any school subject.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
