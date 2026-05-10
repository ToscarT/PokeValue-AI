import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, ArrowUpRight, ShoppingBag, Package, Target, ChevronLeft, ChevronRight } from 'lucide-react';
import { MarketInsight } from '../types/pokemon';
import { cn } from '../lib/utils';

interface Props {
  insights: MarketInsight[];
  formatPrice: (usdAmount: number) => string;
}

const ITEMS_PER_PAGE = 3;

function InsightCard({ insight, index, formatPrice }: { insight: MarketInsight; index: number; formatPrice: (n: number) => string; key?: string | number }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      key={insight.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group bg-white/5 hover:bg-white/[0.08] border border-white/10 rounded-3xl p-6 transition-colors relative overflow-hidden h-full flex flex-col"
    >
      {/* Image Background / Preview */}
      {insight.imageUrl && !imgError && (
        <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
          <img 
            src={insight.imageUrl} 
            alt="" 
            className="w-full h-full object-cover grayscale blur-sm" 
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        </div>
      )}

      {/* Growth Badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-xs font-bold z-10">
        <TrendingUp className="w-3.5 h-3.5" /> +{insight.growthRate}%
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-start gap-4 mb-4">
          <div className="shrink-0">
            {insight.imageUrl && !imgError ? (
              <div className="w-16 h-16 rounded-xl border border-white/10 overflow-hidden bg-black/40">
                <img 
                  src={insight.imageUrl} 
                  alt={insight.title} 
                  className="w-full h-full object-cover hover:scale-110 transition-transform" 
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
              </div>
            ) : (
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                insight.type === 'card' ? "bg-red-500/20 text-red-500" : "bg-blue-500/20 text-blue-500"
              )}>
                {insight.type === 'card' ? <Package className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1 group-hover:text-red-400 transition-colors uppercase tracking-tight leading-tight">{insight.title}</h3>
            <div className="flex flex-wrap gap-2">
              {insight.tags.map(tag => (
                <span key={tag} className="text-[10px] font-mono uppercase bg-white/5 px-1.5 py-0.5 rounded text-gray-500">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-400 mb-6 line-clamp-3 leading-relaxed italic">
          "{insight.description}"
        </p>

        <div className="mt-auto">
          <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
            <div className="space-y-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Current Entry</div>
              <div className="text-lg font-black text-white">{formatPrice(insight.currentValue)}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">1YR Prediction</div>
              <div className="text-lg font-black text-blue-400 flex items-center gap-1">
                {formatPrice(insight.predictedValue)}
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between gap-4">
            <button className="flex-1 py-2 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors border border-white/5 hover:border-white/10 rounded-lg bg-white/5 hover:bg-white/10">
              <Target className="w-3.5 h-3.5" /> Analysis 
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function InvestmentDashboard({ insights, formatPrice }: Props) {
  const [currentPage, setCurrentPage] = useState(0);

  if (insights.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded-3xl bg-white/5 border border-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  const totalPages = Math.ceil(insights.length / ITEMS_PER_PAGE);
  const currentItems = insights.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE);

  const nextPage = () => setCurrentPage((prev) => (prev + 1) % totalPages);
  const prevPage = () => setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);

  return (
    <div className="space-y-8">
      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {currentItems.map((insight, index) => (
              <InsightCard key={insight.id} insight={insight} index={index} formatPrice={formatPrice} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
          Page {currentPage + 1} of {totalPages}
        </div>
        <div className="flex gap-2">
          <button 
            onClick={prevPage}
            className="p-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={nextPage}
            className="p-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
