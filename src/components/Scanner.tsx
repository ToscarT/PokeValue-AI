import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, X, ShieldCheck, Zap } from 'lucide-react';
import { cn } from '../lib/utils';
import { analyzeCard } from '../services/gemini';
import { AnalysisResult } from '../types/pokemon';

interface ScannerProps {
  onAnalyzingChange: (isAnalyzing: boolean) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onTabChange: (tab: 'history') => void;
}

export default function Scanner({ onAnalyzingChange, onAnalysisComplete, onTabChange }: ScannerProps) {
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);

  const onDropFront = useCallback((acceptedFiles: File[]) => {
    const reader = new FileReader();
    reader.onload = () => setFrontImage(reader.result as string);
    reader.readAsDataURL(acceptedFiles[0]);
  }, []);

  const onDropBack = useCallback((acceptedFiles: File[]) => {
    const reader = new FileReader();
    reader.onload = () => setBackImage(reader.result as string);
    reader.readAsDataURL(acceptedFiles[0]);
  }, []);

  const { getRootProps: getFrontRoot, getInputProps: getFrontInput, isDragActive: isFrontActive } = useDropzone({ 
    onDrop: onDropFront, 
    accept: { 'image/*': [] },
    multiple: false 
  } as any);

  const { getRootProps: getBackRoot, getInputProps: getBackInput, isDragActive: isBackActive } = useDropzone({ 
    onDrop: onDropBack, 
    accept: { 'image/*': [] },
    multiple: false 
  } as any);

  const handleAnalyze = async () => {
    if (!frontImage || !backImage) return;
    
    onAnalyzingChange(true);
    try {
      const result = await analyzeCard(frontImage, backImage);
      onAnalysisComplete(result);
      onTabChange('history');
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Analysis failed. Please try again with clearer images.');
    } finally {
      onAnalyzingChange(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Front Image */}
        <div 
          {...getFrontRoot()} 
          className={cn(
            "relative aspect-[3/4] rounded-2xl border-2 border-dashed flex flex-center items-center justify-center cursor-pointer transition-all duration-300 group overflow-hidden",
            isFrontActive ? "border-red-500 bg-red-500/5" : "border-white/10 bg-white/5 hover:border-white/20"
          )}
        >
          <input {...getFrontInput()} />
          {frontImage ? (
            <>
              <img src={frontImage} alt="Front" className="absolute inset-0 w-full h-full object-cover" />
              <button 
                onClick={(e) => { e.stopPropagation(); setFrontImage(null); }}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <p className="font-semibold mb-1">Upload Card Front</p>
              <p className="text-xs text-gray-500">Drag & drop or click to scan</p>
            </div>
          )}
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur-md rounded text-[10px] font-bold tracking-widest uppercase text-white/70">
            Side A (Identity)
          </div>
        </div>

        {/* Back Image */}
        <div 
          {...getBackRoot()} 
          className={cn(
            "relative aspect-[3/4] rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all duration-300 group overflow-hidden",
            isBackActive ? "border-blue-500 bg-blue-500/5" : "border-white/10 bg-white/5 hover:border-white/20"
          )}
        >
          <input {...getBackInput()} />
          {backImage ? (
            <>
              <img src={backImage} alt="Back" className="absolute inset-0 w-full h-full object-cover" />
              <button 
                onClick={(e) => { e.stopPropagation(); setBackImage(null); }}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <p className="font-semibold mb-1">Upload Card Back</p>
              <p className="text-xs text-gray-500">Drag & drop or click to scan</p>
            </div>
          )}
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur-md rounded text-[10px] font-bold tracking-widest uppercase text-white/70">
            Side B (Condition)
          </div>
        </div>
      </div>

      <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-gray-400">
          <p className="text-white font-medium mb-1">Analysis Tips</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ensure bright, even lighting (natural light is best)</li>
            <li>Use a neutral, dark background for best focus</li>
            <li>Take photos directly from above to avoid perspective warp</li>
          </ul>
        </div>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={!frontImage || !backImage}
        className={cn(
          "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all duration-500",
          frontImage && backImage 
            ? "bg-gradient-to-r from-red-600 to-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:shadow-[0_0_30px_rgba(220,38,38,0.6)] active:scale-95" 
            : "bg-white/10 text-gray-500 cursor-not-allowed"
        )}
      >
        <Zap className={cn("w-5 h-5", frontImage && backImage ? "fill-white" : "")} />
        Initialize AI Evaluation
      </button>
    </div>
  );
}
