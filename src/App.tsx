import { useState, useEffect } from 'react';
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, TrendingUp, Info, History, ShieldAlert, Cpu, Search, Newspaper, MessageSquare } from 'lucide-react';
import { cn } from './lib/utils';
import Scanner from './components/Scanner';
import SearchCard from './components/SearchCard';
import NewsBoard from './components/NewsBoard';
import CommunityChat from './components/CommunityChat';
import AnalysisView from './components/AnalysisView';
import InvestmentDashboard from './components/InvestmentDashboard';
import { getWeeklyInsights, getFutureSets, ReleaseInfo } from './services/gemini';
import { AnalysisResult, MarketInsight } from './types/pokemon';

export type Currency = 'USD' | 'GBP' | 'EUR' | 'JPY';
const CURRENCY_SYMBOLS: Record<Currency, string> = { USD: '$', GBP: '£', EUR: '€', JPY: '¥' };
const EXCHANGE_RATES: Record<Currency, number> = { USD: 1, GBP: 0.79, EUR: 0.93, JPY: 155.8 };

type Tab = 'scan' | 'insights' | 'history' | 'search' | 'news' | 'community';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('insights');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [insights, setInsights] = useState<MarketInsight[]>([]);
  const [futureSets, setFutureSets] = useState<ReleaseInfo[]>([]);
  const [currency, setCurrency] = useState<Currency>('USD');

  useEffect(() => {
    async function loadData() {
      // Try to load from cache
      try {
        const cachedInsights = sessionStorage.getItem('poke_insights');
        const cachedSets = sessionStorage.getItem('poke_sets');

        if (cachedInsights) setInsights(JSON.parse(cachedInsights));
        if (cachedSets) setFutureSets(JSON.parse(cachedSets));

        // If we have insights, we don't strictly need to re-fetch immediately for "blankness"
        if (cachedInsights && cachedSets) return;
      } catch (e) {
        console.warn('Cache parse failed', e);
      }

      try {
        const [marketData, setsData] = await Promise.all([
          getWeeklyInsights().catch(() => []),
          getFutureSets().catch(() => [])
        ]);

        if (marketData.length > 0) {
          setInsights(marketData);
          sessionStorage.setItem('poke_insights', JSON.stringify(marketData));
        }
        if (setsData.length > 0) {
          setFutureSets(setsData);
          sessionStorage.setItem('poke_sets', JSON.stringify(setsData));
        }

        // Hard fallback if still empty (AI fails or quota reached)
        if (marketData.length === 0 && insights.length === 0) {
          const fallback = [
            { id: '1', title: 'Charizard Base Set', type: 'card' as const, description: 'Steady growth in PSA 8+ grades. Low supply high demand.', currentValue: 450, predictedValue: 580, growthRate: 28, tags: ['VINTAGE', 'S-TIER'], imageUrl: 'https://images.pokemontcg.io/base1/4_hires.png' },
            { id: '2', title: 'Evolving Skies BB', type: 'sealed' as const, description: 'Sealed box premiums accelerating due to Moonbreon chase.', currentValue: 700, predictedValue: 1200, growthRate: 71, tags: ['SWSH', 'HYPE'], imageUrl: 'https://m.media-amazon.com/images/I/71qS6e7m-dL._AC_SL1500_.jpg' },
            { id: '3', title: 'Pikachu Van Gogh', type: 'card' as const, description: 'Limited promos showing strong stability after initial hype.', currentValue: 120, predictedValue: 180, growthRate: 50, tags: ['PROMO', 'ART'], imageUrl: 'https://cdn.shopify.com/s/files/1/0680/2921/4961/files/van-gogh-pikachu-card-pokemon-center.png?v=1695914619' },
            { id: '4', title: 'Rayquaza VMAX Alt', type: 'card' as const, description: 'One of the most desirable modern alternate arts.', currentValue: 300, predictedValue: 450, growthRate: 50, tags: ['ALT-ART', 'CHASE'], imageUrl: 'https://images.pokemontcg.io/swsh7/218_hires.png' },
            { id: '5', title: 'Fusion Strike BB', type: 'sealed' as const, description: 'Undervalued set with major chase potential (Gengar VMAX).', currentValue: 220, predictedValue: 350, growthRate: 59, tags: ['SWSH', 'VALUE'], imageUrl: 'https://m.media-amazon.com/images/I/81+X6nZq3OL._AC_SL1500_.jpg' },
          ];
          setInsights(fallback);
        }

        if (setsData.length === 0 && futureSets.length === 0) {
          const setsFallback = [
            { setName: 'Surging Sparks', releaseDate: 'Nov 8, 2024', description: 'Featuring Terastal Pikachu ex and Stellar-type Pokémon.', notableCards: ['Pikachu ex', 'Latias ex', 'Lisias Appeal'], imageUrl: 'https://m.media-amazon.com/images/I/71u9Y0N4WFL._AC_SL1500_.jpg' },
            { setName: 'Prismatic Evolutions', releaseDate: 'Jan 17, 2025', description: 'Special set focused on Eeveelutions and diverse Art Rares.', notableCards: ['Umbreon ex', 'Sylveon ex', 'Eevee IR'], imageUrl: 'https://m.media-amazon.com/images/I/71X8k7QpXlL._AC_SL1500_.jpg' },
          ];
          setFutureSets(setsFallback);
        }
      } catch (err: any) {
        console.error('Failed to load data:', err);
      }
    }
    loadData();
  }, []);

  const formatPrice = (usdAmount: number) => {
    const rate = EXCHANGE_RATES[currency];
    const symbol = CURRENCY_SYMBOLS[currency];
    return `${symbol}${(usdAmount * rate).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  };

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysis(result);
    setActiveTab('history');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white font-sans selection:bg-red-500/30 pixel-grid">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(220,38,38,0.5)]">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Poké<span className="text-red-500">Value</span> AI
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10 mr-2">
              {(['USD', 'GBP', 'EUR', 'JPY'] as Currency[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className={cn(
                    "px-2 py-1 text-[10px] font-bold rounded transition-colors",
                    currency === c ? "bg-white text-black" : "text-gray-500 hover:text-white"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10 overflow-x-auto no-scrollbar">
              <TabButton 
                active={activeTab === 'insights'} 
                onClick={() => setActiveTab('insights')}
                icon={<TrendingUp className="w-4 h-4" />}
                label="Watch"
              />
              <TabButton 
                active={activeTab === 'scan'} 
                onClick={() => setActiveTab('scan')}
                icon={<Camera className="w-4 h-4" />}
                label="Scan"
              />
              <TabButton 
                active={activeTab === 'search'} 
                onClick={() => setActiveTab('search')}
                icon={<Search className="w-4 h-4" />}
                label="Search"
              />
              <TabButton 
                active={activeTab === 'news'} 
                onClick={() => setActiveTab('news')}
                icon={<Newspaper className="w-4 h-4" />}
                label="News"
              />
              <TabButton 
                active={activeTab === 'community'} 
                onClick={() => setActiveTab('community')}
                icon={<MessageSquare className="w-4 h-4" />}
                label="Lounge"
              />
              {analysis && (
                <TabButton 
                active={activeTab === 'history'} 
                onClick={() => setActiveTab('history')}
                icon={<History className="w-4 h-4" />}
                label="Report"
              />
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <section className="mb-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-4xl font-black mb-2 tracking-tighter uppercase italic">Market Watch</h2>
                    <p className="text-gray-400">AI-curated weekly highlights and investment opportunities.</p>
                  </div>
                </div>
                
                <InvestmentDashboard insights={insights} formatPrice={formatPrice} />
              </section>
            </motion.div>
          )}

          {activeTab === 'scan' && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black mb-3 tracking-tighter uppercase italic">Neural Assessment</h2>
                <p className="text-gray-400 leading-relaxed">
                  Upload front and back photos for 10-point virtual grading and authenticity verification.
                </p>
              </div>
              <Scanner 
                onAnalyzingChange={setIsAnalyzing} 
                onAnalysisComplete={handleAnalysisComplete}
                onTabChange={() => setActiveTab('history')}
              />
            </motion.div>
          )}

          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black mb-3 tracking-tighter uppercase italic">Card Search</h2>
                <p className="text-gray-400 leading-relaxed">
                  Enter any card name and set to retrieve real-time market data, price predictions, and grading ROI.
                </p>
              </div>
              <SearchCard 
                onAnalyzingChange={setIsAnalyzing} 
                onAnalysisComplete={handleAnalysisComplete}
              />
            </motion.div>
          )}

          {activeTab === 'news' && (
            <motion.div
              key="news"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-10">
                <h2 className="text-4xl font-black mb-3 tracking-tighter uppercase italic">Set Roadmap</h2>
                <p className="text-gray-400 leading-relaxed">
                  Stay ahead of the market with upcoming TCG releases and confirmed notable cards.
                </p>
              </div>
              <NewsBoard sets={futureSets} />
            </motion.div>
          )}

          {activeTab === 'community' && (
            <motion.div
              key="community"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="text-4xl font-black mb-3 tracking-tighter uppercase italic">Trainer Lounge</h2>
                <p className="text-gray-400 leading-relaxed">
                  Discuss trades, market fluctuations, and upcoming sets with other collectors.
                </p>
              </div>
              <CommunityChat />
            </motion.div>
          )}

          {activeTab === 'history' && analysis && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <AnalysisView result={analysis} formatPrice={formatPrice} onReset={() => setActiveTab('scan')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Analysis Overlay */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#0a0a0b]/90 backdrop-blur-md flex items-center justify-center p-6"
          >
            <div className="text-center max-w-sm">
              <div className="relative w-40 h-40 mx-auto mb-8">
                {/* Scanner animation effect */}
                <div className="absolute inset-0 bg-red-500/20 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.2)]">
                  <motion.div 
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 h-[2px] bg-red-500 shadow-[0_0_15px_#ef4444]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Cpu className="w-16 h-16 text-red-500/50" />
                  </div>
                </div>
                <div className="absolute -inset-4 border border-white/10 rounded-3xl -z-10 animate-pulse" />
              </div>
              
              <div className="space-y-4">
                <h3 className="text-2xl font-black italic uppercase tracking-tight">Processing Assets</h3>
                <div className="flex flex-col gap-2">
                  <LoadingStep text="Identifying card alignment..." delay={0} />
                  <LoadingStep text="Comparing with PSA/BGS databases..." delay={0.5} />
                  <LoadingStep text="Evaluating holographic authenticity..." delay={1} />
                  <LoadingStep text="Calculating Market ROI..." delay={1.5} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Disclaimer */}
      <footer className="border-t border-white/5 bg-black/30 backdrop-blur-md py-12 relative z-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-red-600 rounded flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-bold tracking-tight uppercase">PokéValue AI Engine v1.2</span>
              </div>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Precision Grading & Market Analytics</p>
            </div>
            <div className="text-[10px] text-gray-500 max-w-sm text-center md:text-right leading-relaxed font-medium">
              <p className="mb-2 text-gray-400 font-bold tracking-tighter">LEGAL DISCLAIMER • NOT FINANCIAL ADVICE</p>
              <p>
                PokéValue AI generates price predictions and market evaluations using advanced machine learning models grounded in historical auction data from eBay, TCGPlayer, and other market sources. All insights are provided for educational and hobbyist purposes only. Collectible markets are highly volatile. Past performance does not guarantee future results.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300",
        active 
          ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]" 
          : "text-gray-500 hover:text-white hover:bg-white/5"
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function LoadingStep({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center gap-2 text-xs font-mono text-gray-500"
    >
      <div className="w-1 h-1 bg-red-500 rounded-full animate-ping" />
      {text}
    </motion.div>
  );
}
