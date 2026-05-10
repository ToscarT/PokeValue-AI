import { motion } from 'motion/react';
import { 
  Award, 
  ShieldCheck, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ChevronRight,
  Target,
  Scale,
  Zap,
  RefreshCcw,
  ArrowUpRight,
  ExternalLink,
  Calendar,
  Info
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AnalysisResult } from '../types/pokemon';
import { cn } from '../lib/utils';

interface AnalysisViewProps {
  result: AnalysisResult;
  formatPrice: (usdAmount: number) => string;
  onReset: () => void;
}

export default function AnalysisView({ result, formatPrice, onReset }: AnalysisViewProps) {
  const chartData = [
    { name: 'Now', price: result.valuation.rawPrice },
    { name: '1W', price: result.valuation.prediction.week },
    { name: '1M', price: result.valuation.prediction.month },
    { name: '1Y', price: result.valuation.prediction.year },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Header Info */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
           {result.authenticity.isFake ? (
             <div className="flex items-center gap-2 px-3 py-1 bg-red-500/20 border border-red-500/50 rounded-full text-red-500 text-xs font-bold uppercase tracking-widest">
               <ShieldAlert className="w-4 h-4" /> Fake Detected
             </div>
           ) : (
             <div className="flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full text-green-500 text-xs font-bold uppercase tracking-widest">
               <ShieldCheck className="w-4 h-4" /> Authenticated
             </div>
           )}
        </div>
        
        <div className="md:flex gap-8 items-start">
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-1 tracking-tight">{result.cardInfo.name}</h2>
            <p className="text-gray-400 mb-4 flex items-center gap-2">
              {result.cardInfo.set} <span className="w-1 h-1 bg-gray-600 rounded-full" /> #{result.cardInfo.number} <span className="w-1 h-1 bg-gray-600 rounded-full" /> {result.cardInfo.rarity}
            </p>
            <p className="text-sm text-gray-300 leading-relaxed max-w-2xl">{result.cardInfo.description}</p>
          </div>
          
          <div className="mt-6 md:mt-0 text-right">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Estimated Raw Value</div>
            <div className="text-4xl font-black text-white">{formatPrice(result.valuation.rawPrice)}</div>
            <div className={cn(
              "flex items-center justify-end gap-1 text-sm font-medium mt-1",
              result.valuation.trend === 'up' ? "text-green-400" : "text-red-400"
            )}>
              {result.valuation.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              Market Trend: {result.valuation.trend.toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grading Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold flex items-center gap-2"><Award className="w-5 h-5 text-yellow-500" /> AI Virtual Grade</h3>
              <div className="text-3xl font-black text-white">{result.grading.score}</div>
            </div>
            
            <div className="space-y-4">
              <GradeBar label="Centering" value={result.grading.centering} />
              <GradeBar label="Edges" value={result.grading.edges} />
              <GradeBar label="Corners" value={result.grading.corners} />
              <GradeBar label="Surface" value={result.grading.surface} />
            </div>
            
            <p className="mt-6 text-xs text-gray-400 italic leading-relaxed">
              "{result.grading.explanation}"
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Target className="w-5 h-5 text-blue-500" /> Grade Probabilities</h3>
            <div className="space-y-3">
              {result.grading.potentialGrades.map((pg, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm font-mono text-gray-400 underline decoration-white/10">PSA {pg.grade}</span>
                  <div className="flex items-center gap-3 flex-1 px-4">
                    <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${pg.probability * 100}%` }}
                        className="h-full bg-blue-500/50"
                      />
                    </div>
                  </div>
                  <span className="text-sm font-bold">{(pg.probability * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Valuation & ROI Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2"><RefreshCcw className="w-5 h-5 text-purple-500" /> ROI Calculator</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-sm text-gray-400">Potential Profit</span>
                  <span className="text-2xl font-bold text-green-400">+{formatPrice(result.roiAnalysis.estimatedProfit)}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-sm text-gray-400">ROI %</span>
                  <span className="text-2xl font-bold text-blue-400">{result.roiAnalysis.roiPercentage}%</span>
                </div>
                <div className={cn(
                  "p-4 rounded-xl text-center font-bold text-sm border",
                  result.roiAnalysis.shouldGrade ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"
                )}>
                  {result.roiAnalysis.shouldGrade ? "RECOMMENDED FOR GRADING" : "GRADE NOT RECOMMENDED"}
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
              <h3 className="font-bold mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2"><DollarSign className="w-5 h-5 text-green-500" /> Market Listings</div>
                <div className="text-[8px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/30 uppercase tracking-widest font-bold">Live Data</div>
              </h3>
              <div className="space-y-3 font-mono text-sm">
                <div className="flex justify-between text-gray-400"><span>PSA 10 Avg:</span> <span className="text-white">{formatPrice(result.valuation.psa10Price)}</span></div>
                <div className="flex justify-between text-gray-400"><span>PSA 9 Avg:</span> <span className="text-white">{formatPrice(result.valuation.psa9Price)}</span></div>
                <div className="flex justify-between text-gray-400"><span>Last eBay:</span> <span className="text-white">{formatPrice(result.valuation.lastSoldEbay)}</span></div>
                <div className="flex justify-between text-gray-400"><span>Last TCG:</span> <span className="text-white">{formatPrice(result.valuation.lastSoldTCGPlayer)}</span></div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-[9px] text-gray-500 flex flex-col gap-1">
                <div className="flex items-center gap-1 font-bold text-gray-400">
                  <ShieldCheck className="w-3 h-3" /> INFORMATIONAL PURPOSES ONLY
                </div>
                <p>Grounding Sources: eBay Sold, TCGPlayer Market, Vinted listings. Values are estimated based on auction variance.</p>
              </div>
            </div>
          </div>

          {/* eBay Last Sold Section */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h3 className="font-bold mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-500"><ExternalLink className="w-5 h-5" /> Verified Sales History</div>
              <span className="text-[10px] text-gray-500 font-mono">EBAY LAST SOLD</span>
            </h3>
            <div className="space-y-4">
              {result.valuation.ebayListings.map((listing, i) => (
                <a 
                  key={i}
                  href={listing.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group"
                >
                  <div className="flex-1 mr-4">
                    <div className="text-xs font-bold text-gray-300 group-hover:text-white transition-colors line-clamp-1">{listing.title}</div>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
                      <Calendar className="w-3 h-3" /> {listing.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-black text-green-400">{formatPrice(listing.price)}</div>
                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h3 className="font-bold mb-6 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-red-500" /> Price Prediction</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="name" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value: number) => formatPrice(value)}
                  />
                  <Line type="monotone" dataKey="price" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-between px-2">
              <PredictionItem label="1W" value={result.valuation.prediction.week} base={result.valuation.rawPrice} formatPrice={formatPrice} />
              <PredictionItem label="1M" value={result.valuation.prediction.month} base={result.valuation.rawPrice} formatPrice={formatPrice} />
              <PredictionItem label="1Y" value={result.valuation.prediction.year} base={result.valuation.rawPrice} formatPrice={formatPrice} />
            </div>
          </div>
        </div>
      </div>

      <button 
        onClick={onReset}
        className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center gap-2 text-gray-400 font-medium transition-colors"
      >
        <Zap className="w-4 h-4" /> Start New Scan
      </button>
    </div>
  );
}

function GradeBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-500">
        <span>{label}</span>
        <span>{value}/10</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value * 10}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-red-600 to-red-400"
        />
      </div>
    </div>
  );
}

function PredictionItem({ label, value, base, formatPrice }: { label: string; value: number; base: number; formatPrice: (v: number) => string }) {
  const diff = value - base;
  const percent = ((diff / base) * 100).toFixed(1);
  return (
    <div className="text-center">
      <div className="text-[10px] text-gray-500 mb-1">{label}</div>
      <div className="font-bold text-sm">{formatPrice(value)}</div>
      <div className={cn("text-[10px] font-mono", diff >= 0 ? "text-green-400" : "text-red-400")}>
        {diff >= 0 ? '+' : ''}{percent}%
      </div>
    </div>
  );
}
