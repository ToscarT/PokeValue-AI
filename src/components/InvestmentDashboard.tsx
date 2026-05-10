import { motion } from 'motion/react';
import { TrendingUp, ArrowUpRight, ShoppingBag, Package, DollarSign, Target } from 'lucide-react';
import { MarketInsight } from '../types/pokemon';
import { cn } from '../lib/utils';

interface Props {
  insights: MarketInsight[];
  formatPrice: (usdAmount: number) => string;
}

export default function InvestmentDashboard({ insights, formatPrice }: Props) {
  if (insights.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 rounded-3xl bg-white/5 border border-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="relative group/carousel">
      {/* Scroll Container */}
      <div className="flex overflow-x-auto pb-8 gap-6 snap-x snap-mandatory no-scrollbar scroll-smooth">
        {insights.map((insight, index) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group shrink-0 w-[85vw] md:w-[450px] snap-center bg-white/5 hover:bg-white/[0.08] border border-white/10 rounded-3xl p-6 transition-colors relative overflow-hidden"
          >
            {/* Growth Badge */}
          <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-xs font-bold">
            <TrendingUp className="w-3.5 h-3.5" /> +{insight.growthRate}%
          </div>

          <div className="flex items-start gap-4 mb-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
              insight.type === 'card' ? "bg-red-500/20 text-red-500" : "bg-blue-500/20 text-blue-500"
            )}>
              {insight.type === 'card' ? <Package className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1 group-hover:text-red-400 transition-colors uppercase tracking-tight">{insight.title}</h3>
              <div className="flex gap-2">
                {insight.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-mono uppercase bg-white/5 px-1.5 py-0.5 rounded text-gray-500">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-400 mb-6 line-clamp-2 leading-relaxed italic">
            "{insight.description}"
          </p>

          <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
            <div className="space-y-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Current Entry</div>
              <div className="text-xl font-black text-white">{formatPrice(insight.currentValue)}</div>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">1YR Prediction</div>
              <div className="text-xl font-black text-blue-400 flex items-center gap-1">
                {formatPrice(insight.predictedValue)}
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between gap-4">
             <button className="flex-1 py-2 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors border border-white/5 hover:border-white/10 rounded-lg">
               <Target className="w-3.5 h-3.5" /> Market Analysis 
             </button>
             <div className="text-[8px] text-gray-600 uppercase font-bold tracking-tighter leading-tight text-right w-24">
               Hobbyist Insight Only
             </div>
          </div>
        </motion.div>
      ))}
      </div>
    </div>
  );
}
