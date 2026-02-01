import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import CodeOutput from './components/CodeOutput';
import FinancialCharts from './components/FinancialCharts';
import GoalInput from './components/GoalInput';
import GoalProgress from './components/GoalProgress';
import LoadingState from './components/LoadingState';
import { analyzeFinancialData } from './services/geminiService';
import { generateFinancialHtml } from './utils/htmlGenerator';
import { FinancialReport, GeneratedCode, ReportType, OutputLanguage } from './types';
import { LayoutTemplate, ShieldCheck, Sun, Moon, ChevronDown, Coins, Globe, CalendarRange, CheckSquare, Wand2 } from 'lucide-react';

const CURRENCIES = [
    { code: 'KRW', symbol: '₩', label: 'KRW (₩)' },
    { code: 'USD', symbol: '$', label: 'USD ($)' },
    { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
    { code: 'CNY', symbol: '¥', label: 'CNY (¥)' },
    { code: 'EUR', symbol: '€', label: 'EUR (€)' },
];

const LANGUAGES: { code: OutputLanguage; label: string }[] = [
    { code: 'KO', label: 'Korean (한국어)' },
    { code: 'EN', label: 'English (English)' },
];

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<FinancialReport | null>(null);
  
  // Data State
  const [currentCsv, setCurrentCsv] = useState<string | null>(null);
  const [historicalCsv, setHistoricalCsv] = useState<string | null>(null);
  
  // Generated Codes State
  const [generatedCodes, setGeneratedCodes] = useState<Record<string, GeneratedCode>>({});
  
  const [error, setError] = useState<string | null>(null);
  
  // Year/Period State
  const currentYear = new Date().getFullYear();
  const [startYear, setStartYear] = useState(currentYear.toString());
  const [endYear, setEndYear] = useState(currentYear.toString());
  
  const [currency, setCurrency] = useState(CURRENCIES[0]); // Default KRW
  const [language, setLanguage] = useState<OutputLanguage>('KO'); // Default Korean
  
  // Goal State
  const [budgetLimit, setBudgetLimit] = useState<number>(0);
  const [savingsTarget, setSavingsTarget] = useState<number>(0);
  
  // Report Options State
  const [selectedTypes, setSelectedTypes] = useState<ReportType[]>([
      ReportType.INCOME_STATEMENT, 
      ReportType.BALANCE_SHEET
  ]);

  // Theme State
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('theme') || 'dark';
    }
    return 'dark';
  });

  // Generate year options (Current year + 1 down to 6 years ago)
  const yearOptions = Array.from({ length: 8 }, (_, i) => currentYear + 1 - i);

  // Derived Period
  const selectedPeriod = startYear === endYear ? startYear : `${startYear}-${endYear}`;

  // Apply Theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleTypeToggle = (type: ReportType) => {
      setSelectedTypes(prev => {
          if (prev.includes(type)) return prev.filter(t => t !== type);
          return [...prev, type];
      });
  };

  // Re-generate HTML if report, currency, language, period or selection changes
  useEffect(() => {
    if (report) {
        const newCodes: Record<string, GeneratedCode> = {};
        
        // Generate Income Statement & Balance Sheet if available
        newCodes[ReportType.INCOME_STATEMENT] = generateFinancialHtml(report, ReportType.INCOME_STATEMENT, currency.symbol, language, selectedPeriod);
        newCodes[ReportType.BALANCE_SHEET] = generateFinancialHtml(report, ReportType.BALANCE_SHEET, currency.symbol, language, selectedPeriod);
        
        // Generate optional reports if data exists
        if (report.budgetComparison) {
            newCodes[ReportType.BUDGET_COMPARISON] = generateFinancialHtml(report, ReportType.BUDGET_COMPARISON, currency.symbol, language, selectedPeriod);
        }
        if (report.nextYearBudget) {
            newCodes[ReportType.NEXT_YEAR_BUDGET] = generateFinancialHtml(report, ReportType.NEXT_YEAR_BUDGET, currency.symbol, language, selectedPeriod);
        }
        if (report.businessPlan) {
            newCodes[ReportType.BUSINESS_PLAN] = generateFinancialHtml(report, ReportType.BUSINESS_PLAN, currency.symbol, language, selectedPeriod);
        }
        if (report.priorYearComparison) {
            newCodes[ReportType.PRIOR_YEAR_COMPARISON] = generateFinancialHtml(report, ReportType.PRIOR_YEAR_COMPARISON, currency.symbol, language, selectedPeriod);
        }

        setGeneratedCodes(newCodes);
    }
  }, [report, currency, language, selectedPeriod]);

  const handleAnalyze = async () => {
    if (!currentCsv) return;
    
    setLoading(true);
    setError(null);
    setReport(null);
    setGeneratedCodes({});

    try {
        const analyzedReport = await analyzeFinancialData(
            currentCsv, 
            selectedPeriod, 
            selectedTypes,
            historicalCsv
        );
        setReport(analyzedReport);

    } catch (err: any) {
        console.error("App Error:", err);
        setError(err.message || "An unexpected error occurred. Please check your file and try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const selected = CURRENCIES.find(c => c.code === e.target.value);
      if (selected) setCurrency(selected);
  };

  const handleStartYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      setStartYear(val);
      if (parseInt(val) > parseInt(endYear)) {
          setEndYear(val);
      }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#121212] text-gray-900 dark:text-white transition-colors duration-200 selection:bg-blue-500/30">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-[#1a1a1a]/50 backdrop-blur-md sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2 rounded-lg shadow-md">
                    <LayoutTemplate size={20} className="text-white" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
                    Financeflow Generator
                </h1>
            </div>
            <div className="flex items-center space-x-4">
                <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400"
                    aria-label="Toggle Dark Mode"
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <div className="hidden sm:flex items-center space-x-2 text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-1 rounded-full border border-green-200 dark:border-green-900/50">
                    <ShieldCheck size={14} />
                    <span>Secure Processing</span>
                </div>
            </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        
        {/* Intro */}
        <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">Turn Sheets into Beautiful HTML</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-lg mx-auto">
                Upload your monthly Excel/CSV files. We'll generate Webflow-ready financial statements, budget proposals, and business plans.
            </p>
        </div>

        {/* Input Section */}
        <div className="mb-10 max-w-xl mx-auto space-y-4">
            
            {/* Grid 1: Period Selection */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400 font-medium ml-1 flex items-center gap-1">
                        <CalendarRange size={14} />
                        <span>Start Year</span>
                    </label>
                    <div className="relative">
                        <select 
                            value={startYear} 
                            onChange={handleStartYearChange} 
                            className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg pl-4 pr-10 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-full transition-colors cursor-pointer shadow-sm font-medium"
                        >
                            {yearOptions.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col space-y-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400 font-medium ml-1 flex items-center gap-1">
                        <CalendarRange size={14} />
                        <span>End Year</span>
                    </label>
                    <div className="relative">
                        <select 
                            value={endYear} 
                            onChange={(e) => setEndYear(e.target.value)} 
                            className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg pl-4 pr-10 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-full transition-colors cursor-pointer shadow-sm font-medium"
                        >
                            {yearOptions.map((y) => (
                                <option 
                                    key={y} 
                                    value={y}
                                    disabled={y < parseInt(startYear)}
                                    className={y < parseInt(startYear) ? "text-gray-300 dark:text-gray-600" : ""}
                                >
                                    {y}
                                </option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid 2: Currency & Language */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400 font-medium ml-1">Currency</label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                             <Coins size={16} />
                        </div>
                        <select 
                            value={currency.code}
                            onChange={handleCurrencyChange} 
                            className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg pl-10 pr-10 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-full transition-colors cursor-pointer shadow-sm font-medium"
                        >
                            {CURRENCIES.map((c) => (
                                <option key={c.code} value={c.code}>{c.label}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col space-y-2">
                    <label className="text-sm text-gray-600 dark:text-gray-400 font-medium ml-1">Output Language</label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                             <Globe size={16} />
                        </div>
                        <select 
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as OutputLanguage)}
                            className="appearance-none bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg pl-10 pr-10 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-full transition-colors cursor-pointer shadow-sm font-medium"
                        >
                            {LANGUAGES.map((l) => (
                                <option key={l.code} value={l.code}>{l.label}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                            <ChevronDown size={16} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Report Type Selector */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckSquare size={16} className="text-blue-500" />
                    <span>Select Reports to Generate</span>
                </h3>
                <div className="grid grid-cols-1 gap-3">
                    {/* Basic Reports */}
                    <div className="flex items-center space-x-2 opacity-70 cursor-not-allowed">
                        <input type="checkbox" checked disabled className="rounded text-blue-500 focus:ring-blue-500 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">Income Statement & Balance Sheet (Default)</span>
                    </div>

                    <label className="flex items-center space-x-2 cursor-pointer group">
                        <input 
                            type="checkbox" 
                            checked={selectedTypes.includes(ReportType.PRIOR_YEAR_COMPARISON)}
                            onChange={() => handleTypeToggle(ReportType.PRIOR_YEAR_COMPARISON)}
                            className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600" 
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-200 group-hover:text-blue-500 transition-colors">
                            Year-Over-Year Comparison <span className="text-xs text-gray-400 ml-1">(Requires Historical Data)</span>
                        </span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer group">
                        <input 
                            type="checkbox" 
                            checked={selectedTypes.includes(ReportType.BUDGET_COMPARISON)}
                            onChange={() => handleTypeToggle(ReportType.BUDGET_COMPARISON)}
                            className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600" 
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-200 group-hover:text-blue-500 transition-colors">Budget vs Actual Comparison</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer group">
                        <input 
                            type="checkbox" 
                            checked={selectedTypes.includes(ReportType.NEXT_YEAR_BUDGET)}
                            onChange={() => handleTypeToggle(ReportType.NEXT_YEAR_BUDGET)}
                            className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600" 
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-200 group-hover:text-blue-500 transition-colors">Next Year Budget Proposal</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer group">
                        <input 
                            type="checkbox" 
                            checked={selectedTypes.includes(ReportType.BUSINESS_PLAN)}
                            onChange={() => handleTypeToggle(ReportType.BUSINESS_PLAN)}
                            className="rounded text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600" 
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-200 group-hover:text-blue-500 transition-colors">Next Year Business Plan</span>
                    </label>
                </div>
            </div>
            
            <GoalInput 
                budgetLimit={budgetLimit}
                setBudgetLimit={setBudgetLimit}
                savingsTarget={savingsTarget}
                setSavingsTarget={setSavingsTarget}
                currencySymbol={currency.symbol}
            />

            {/* Dual File Uploads */}
            <div className="space-y-6">
                <FileUpload 
                    title="Current Period Data" 
                    description={`Upload financial data for ${selectedPeriod}.`}
                    onDataReady={setCurrentCsv} 
                />
                
                <FileUpload 
                    title="Historical Data (Optional)" 
                    description="Upload previous years' data for better comparisons and trend analysis."
                    onDataReady={setHistoricalCsv} 
                />
            </div>

            {/* Main Action Button */}
            <button
                onClick={handleAnalyze}
                disabled={!currentCsv || loading}
                className={`w-full py-4 px-6 rounded-xl font-bold text-lg shadow-xl transition-all flex items-center justify-center space-x-3
                    ${currentCsv && !loading
                        ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-blue-500/30 transform hover:-translate-y-0.5' 
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none'
                    }`}
            >
                <Wand2 size={24} />
                <span>{loading ? 'Analyzing with Gemini...' : 'Generate Financial Reports'}</span>
            </button>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-200 px-4 py-3 rounded-lg text-sm text-center animate-pulse">
                    <p className="font-semibold">Analysis Failed</p>
                    <p>{error}</p>
                </div>
            )}
        </div>

        {/* Loading State */}
        {loading && <LoadingState />}

        {/* Results Section */}
        {report && !loading && (
            <div className="animate-fade-in-up space-y-12">
                <div className="flex flex-col md:flex-row items-center justify-between bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30 p-6 rounded-2xl transition-colors">
                    <div>
                        <h3 className="text-xl font-bold text-blue-900 dark:text-blue-100">Analysis Complete</h3>
                        <p className="text-blue-700/70 dark:text-blue-300/70 text-sm mt-1">
                            Successfully processed transactions for {selectedPeriod}.
                        </p>
                    </div>
                    <div className="mt-4 md:mt-0 text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Net Income</p>
                        <p className={`text-2xl font-mono font-bold ${report.netIncome >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {currency.symbol}{report.netIncome.toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Charts and Goal Progress */}
                <div className="space-y-8">
                    <GoalProgress 
                        totalExpense={report.totalExpense}
                        budgetLimit={budgetLimit}
                        netIncome={report.netIncome}
                        savingsTarget={savingsTarget}
                        currencySymbol={currency.symbol}
                    />
                    
                    <FinancialCharts data={report} currencySymbol={currency.symbol} />
                </div>

                <div className="space-y-6">
                    {generatedCodes[ReportType.INCOME_STATEMENT] && (
                        <CodeOutput 
                            title={`Income Statement HTML (${language})`}
                            code={generatedCodes[ReportType.INCOME_STATEMENT]} 
                        />
                    )}
                    
                    {generatedCodes[ReportType.BALANCE_SHEET] && (
                        <CodeOutput 
                            title={`Balance Sheet HTML (${language})`}
                            code={generatedCodes[ReportType.BALANCE_SHEET]} 
                        />
                    )}

                    {generatedCodes[ReportType.PRIOR_YEAR_COMPARISON] && (
                        <CodeOutput 
                            title={`Year-Over-Year Comparison HTML (${language})`}
                            code={generatedCodes[ReportType.PRIOR_YEAR_COMPARISON]} 
                        />
                    )}

                    {generatedCodes[ReportType.BUDGET_COMPARISON] && (
                        <CodeOutput 
                            title={`Budget vs Actual HTML (${language})`}
                            code={generatedCodes[ReportType.BUDGET_COMPARISON]} 
                        />
                    )}

                    {generatedCodes[ReportType.NEXT_YEAR_BUDGET] && (
                        <CodeOutput 
                            title={`Next Year Budget Proposal HTML (${language})`}
                            code={generatedCodes[ReportType.NEXT_YEAR_BUDGET]} 
                        />
                    )}

                    {generatedCodes[ReportType.BUSINESS_PLAN] && (
                        <CodeOutput 
                            title={`Business Plan HTML (${language})`}
                            code={generatedCodes[ReportType.BUSINESS_PLAN]} 
                        />
                    )}
                </div>
            </div>
        )}
      </main>
      
      <footer className="border-t border-gray-200 dark:border-gray-800 mt-20 py-8 text-center text-gray-500 dark:text-gray-600 text-sm transition-colors">
        <p>Built with Gemini 2.5 & React</p>
      </footer>
    </div>
  );
};

export default App;