import React from 'react';
import { Loader2, FileText, Wand2 } from 'lucide-react';

const LoadingState: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-10 shadow-sm text-center mt-8 animate-fade-in">
      <div className="flex flex-col items-center justify-center space-y-6">
        
        {/* Animated Icon Container */}
        <div className="relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
                <div className="absolute -bottom-2 -right-2 bg-indigo-100 dark:bg-indigo-900/50 p-1.5 rounded-lg border border-white dark:border-gray-800">
                    <Wand2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                </div>
            </div>
        </div>

        <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Analyzing Financial Data
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
                Our AI is categorizing your transactions and generating the financial statements. This may take 10-20 seconds.
            </p>
        </div>

        {/* Progress Visual */}
        <div className="w-full max-w-xs space-y-3 pt-2">
            <div className="flex justify-between text-xs text-gray-400 font-medium px-1">
                <span>Processing Files</span>
                <span>Generating HTML</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 w-1/2 animate-[shimmer_1.5s_infinite_linear] rounded-full relative">
                    <div className="absolute inset-0 bg-white/30 skew-x-12 translate-x-[-100%] animate-[shimmer-slide_1.5s_infinite]"></div>
                </div>
            </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer-slide {
            from { transform: translateX(-100%) skewX(-12deg); }
            to { transform: translateX(200%) skewX(-12deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingState;