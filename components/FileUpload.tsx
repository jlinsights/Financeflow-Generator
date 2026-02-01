import React, { useCallback, useState } from 'react';
import * as XLSX from 'xlsx';
import { UploadCloud, FileSpreadsheet, AlertCircle, Link as LinkIcon, Plus, X, Layers, CheckCircle, RefreshCw } from 'lucide-react';

interface FileUploadProps {
  title?: string;
  description?: string;
  onDataReady: (data: string | null) => void;
}

interface StagedFile {
  id: string;
  type: 'file' | 'url';
  name: string;
  source: File | string; // File object or URL string
}

const FileUpload: React.FC<FileUploadProps> = ({ 
    title = "Upload Data", 
    description = "Upload your monthly financial files.",
    onDataReady 
}) => {
  const [stagedItems, setStagedItems] = useState<StagedFile[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Helper to generate IDs
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // 1. Handle Local Files
  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    setValidationError(null);

    const newItems: StagedFile[] = [];
    const ALLOWED_EXTENSIONS = ['xlsx', 'xls', 'csv'];
    const MAX_SIZE_MB = 5;

    Array.from(files).forEach(file => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      
      if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
        setValidationError(`Skipped "${file.name}": Invalid file type.`);
        return;
      }
      
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setValidationError(`Skipped "${file.name}": Exceeds 5MB.`);
        return;
      }

      newItems.push({
        id: generateId(),
        type: 'file',
        name: file.name,
        source: file
      });
    });

    setStagedItems(prev => [...prev, ...newItems]);
  }, []);

  // 2. Handle Google Sheet URL
  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    setValidationError(null);

    if (!urlInput.includes('docs.google.com/spreadsheets')) {
        setValidationError("Invalid URL. Must be a Google Sheet link.");
        return;
    }

    setStagedItems(prev => [...prev, {
        id: generateId(),
        type: 'url',
        name: 'Google Sheet (Pending Fetch)',
        source: urlInput.trim()
    }]);
    
    setUrlInput('');
  };

  const removeDtagedItem = (id: string) => {
    setStagedItems(prev => prev.filter(item => item.id !== id));
  };

  const handleReset = () => {
      setStagedItems([]);
      setIsDataLoaded(false);
      onDataReady(null);
      setValidationError(null);
  };

  // 3. Process All Logic (Merge)
  const processAll = async () => {
    if (stagedItems.length === 0) return;
    
    setIsProcessing(true);
    setValidationError(null);
    
    try {
        const csvPromises = stagedItems.map(async (item) => {
            if (item.type === 'file') {
                return await readFileAsCsv(item.source as File);
            } else {
                return await fetchUrlAsCsv(item.source as string);
            }
        });

        const csvResults = await Promise.all(csvPromises);
        
        let finalCsv = '';
        let headerFound = false;

        csvResults.forEach((csv) => {
            if (!csv || !csv.trim()) return;

            const lines = csv.trim().split('\n');
            if (lines.length === 0) return;

            if (!headerFound) {
                finalCsv += csv.trim() + '\n';
                headerFound = true;
            } else {
                if (lines.length > 1) {
                    const dataOnly = lines.slice(1).join('\n');
                    finalCsv += dataOnly + '\n';
                }
            }
        });

        if (finalCsv.trim().length === 0) {
            throw new Error("No valid data found in the uploaded files.");
        }

        onDataReady(finalCsv);
        setIsDataLoaded(true);

    } catch (err: any) {
        console.error("Merge Error:", err);
        setValidationError(err.message || "Failed to process files.");
    } finally {
        setIsProcessing(false);
    }
  };

  // Helper: Read File
  const readFileAsCsv = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
              try {
                  const data = e.target?.result;
                  const workbook = XLSX.read(data, { type: 'binary' });
                  const sheetName = workbook.SheetNames[0];
                  const sheet = workbook.Sheets[sheetName];
                  const csv = XLSX.utils.sheet_to_csv(sheet);
                  resolve(csv);
              } catch (err) {
                  reject(new Error(`Failed to parse ${file.name}`));
              }
          };
          reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
          reader.readAsBinaryString(file);
      });
  };

  // Helper: Fetch URL
  const fetchUrlAsCsv = async (url: string): Promise<string> => {
      let fetchUrl = url;
      const idMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
      const isPublished = url.includes('/d/e/');

      if (isPublished) {
          if (url.includes('pubhtml')) {
              fetchUrl = url.replace('pubhtml', 'pub?output=csv');
          } else if (url.includes('pub?')) {
              if (!url.includes('output=csv') && !url.includes('format=csv')) {
                  fetchUrl = url + '&output=csv';
              }
          } else {
              const baseUrl = url.split('/').slice(0, 7).join('/');
              fetchUrl = `${baseUrl}/pub?output=csv`;
          }
      } else if (idMatch && idMatch[1]) {
          fetchUrl = `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export?format=csv`;
      }

      const response = await fetch(fetchUrl);
      if (!response.ok) throw new Error(`Failed to fetch Google Sheet (Status ${response.status})`);
      
      const contentType = response.headers.get("content-type");
      if (contentType && !contentType.includes("csv") && !contentType.includes("text")) {
           throw new Error("Google Sheet link returned HTML. Please Publish to Web.");
      }
      
      const text = await response.text();
      if (text.trim().startsWith("<")) throw new Error("Google Sheet link returned HTML. Ensure it's public/published.");
      
      return text;
  };

  if (isDataLoaded) {
      return (
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl p-6 flex items-center justify-between transition-all">
              <div className="flex items-center gap-4">
                  <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full text-green-600 dark:text-green-400">
                      <CheckCircle size={24} />
                  </div>
                  <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">{title} Loaded</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Ready for analysis. {stagedItems.length} file(s) merged.</p>
                  </div>
              </div>
              <button 
                onClick={handleReset}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                title="Reset Data"
              >
                  <RefreshCw size={20} />
              </button>
          </div>
      );
  }

  return (
    <div className="space-y-4 bg-white dark:bg-gray-800/50 p-5 rounded-xl border border-gray-200 dark:border-gray-700/50">
      <div className="mb-2">
          <h4 className="font-semibold text-gray-900 dark:text-white">{title}</h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
      
      {/* 1. Drag & Drop Area */}
      <div 
        className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-all duration-200 
        ${isProcessing ? 'border-gray-400 opacity-50 cursor-not-allowed' : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
      >
        <input 
          type="file" 
          multiple
          accept=".xlsx,.xls,.csv" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={isProcessing}
        />
        <div className="flex flex-col items-center justify-center space-y-1">
           <UploadCloud className="w-6 h-6 text-gray-400 dark:text-gray-500" />
           <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Drag files or Browse
           </p>
        </div>
      </div>

      {/* 2. Google Sheets Input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
            <div className="absolute left-3 top-2.5 text-gray-400">
                <LinkIcon size={14} />
            </div>
            <input 
                type="text" 
                placeholder="Google Sheet Link (Published)"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
                disabled={isProcessing}
                className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-xs rounded-lg pl-8 pr-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
        </div>
        <button 
            onClick={handleAddUrl}
            disabled={!urlInput.trim() || isProcessing}
            className="px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-medium transition-colors"
        >
            <Plus size={16} />
        </button>
      </div>

      {/* 3. Staged Items List */}
      {stagedItems.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 p-3">
              <ul className="space-y-1 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
                  {stagedItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2 overflow-hidden">
                              <FileSpreadsheet size={12} className="text-gray-400" />
                              <span className="truncate text-gray-600 dark:text-gray-300" title={item.name}>
                                  {item.type === 'url' ? 'Google Sheet' : item.name}
                              </span>
                          </div>
                          <button 
                            onClick={() => removeDtagedItem(item.id)}
                            disabled={isProcessing}
                            className="text-gray-400 hover:text-red-500"
                          >
                              <X size={12} />
                          </button>
                      </li>
                  ))}
              </ul>
          </div>
      )}

      {/* Error Message */}
      {validationError && (
         <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg flex items-center gap-2">
            <AlertCircle size={12} />
            {validationError}
         </div>
      )}

      {/* Main Action Button */}
      <button
        onClick={processAll}
        disabled={stagedItems.length === 0 || isProcessing}
        className={`w-full py-2.5 px-4 rounded-lg font-semibold shadow-sm transition-all flex items-center justify-center space-x-2 text-sm
            ${stagedItems.length > 0 && !isProcessing
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
            }`}
      >
        {isProcessing ? 'Processing...' : `Load ${stagedItems.length} File(s)`}
      </button>

    </div>
  );
};

export default FileUpload;