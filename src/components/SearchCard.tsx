import React, { useState } from 'react';
import { Search, Zap, Loader2 } from 'lucide-react';
import { searchCard } from '../services/gemini';
import { AnalysisResult } from '../types/pokemon';
import { cn } from '../lib/utils';

interface SearchCardProps {
  onAnalyzingChange: (isAnalyzing: boolean) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
}

export default function SearchCard({ onAnalyzingChange, onAnalysisComplete }: SearchCardProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    onAnalyzingChange(true);
    try {
      const result = await searchCard(query);
      onAnalysisComplete(result);
    } catch (error) {
      console.error('Search failed:', error);
      alert('Search failed. Please try a more specific card name (e.g., "Charizard Base Set 4/102").');
    } finally {
      setIsSearching(false);
      onAnalyzingChange(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Search className="w-5 h-5 text-red-500" /> Manual Data Retrieval
        </h3>
        
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isSearching}
            placeholder="Search e.g. 'Charizard 1st Edition Base Set'..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-red-500/50 transition-colors"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          
          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className={cn(
              "mt-4 w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300",
              query.trim() && !isSearching
                ? "bg-red-600 text-white shadow-lg hover:shadow-red-600/20 active:scale-[0.98]"
                : "bg-white/5 text-gray-500 cursor-not-allowed"
            )}
          >
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Zap className="w-5 h-5" />
            )}
            {isSearching ? 'Gathering Market Data...' : 'Estimate Market Value'}
          </button>
        </form>
      </div>

      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 text-sm text-gray-400">
        <p className="font-bold text-gray-300 mb-2">Why use Search?</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Get live market data for cards you don't have physically</li>
          <li>Quickly check ROI probabilities for graded purchases</li>
          <li>Compare multiple listings across eBay and TCGPlayer instantly</li>
          <li>Access regional pricing (UK/EU/JP) via the currency toggle</li>
        </ul>
      </div>
    </div>
  );
}
