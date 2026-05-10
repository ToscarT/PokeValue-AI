import { motion } from 'motion/react';
import { Calendar, Star, Info, Timer } from 'lucide-react';
import { ReleaseInfo } from '../services/gemini';

interface Props {
  sets: ReleaseInfo[];
}

export default function NewsBoard({ sets }: Props) {
  if (sets.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 rounded-3xl bg-white/5 border border-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
      {sets.map((set, index) => (
        <motion.div
          key={set.setName}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Timer className="w-24 h-24 text-red-500" />
          </div>

          <div className="flex items-center gap-2 mb-4">
            <div className="px-3 py-1 bg-red-500/20 rounded-full text-red-500 text-[10px] font-black uppercase tracking-widest border border-red-500/30">
               Upcoming Release
            </div>
            <div className="flex items-center gap-1 text-[10px] text-gray-500 font-mono">
              <Calendar className="w-3 h-3" /> {set.releaseDate}
            </div>
          </div>

          <h3 className="text-2xl font-black mb-3 tracking-tighter uppercase italic">{set.setName}</h3>
          <p className="text-sm text-gray-400 mb-6 leading-relaxed italic">"{set.description}"</p>

          <div className="space-y-3">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-500" /> Noteworthy Additions
            </div>
            <div className="flex flex-wrap gap-2">
              {set.notableCards.map(card => (
                <span key={card} className="px-2 py-1 bg-white/5 rounded text-[10px] font-mono text-gray-300 border border-white/5">
                  {card}
                </span>
              ))}
            </div>
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] text-gray-500 italic">
            <Info className="w-3 h-3" /> Data aggregated from official Pokémon TCG roadmap.
          </div>
        </motion.div>
      ))}
    </div>
  );
}
