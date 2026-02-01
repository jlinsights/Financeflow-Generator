import React, { useState } from 'react';
import { GeneratedCode } from '../types';
import { Copy, Check, Code, Scissors, Download, FileText, Loader2 } from 'lucide-react';

interface CodeOutputProps {
    code: GeneratedCode;
    title: string;
}

const CodeOutput: React.FC<CodeOutputProps> = ({ code, title }) => {
    const [activeTab, setActiveTab] = useState<'full' | 'part1' | 'part2'>('full');
    const [copied, setCopied] = useState(false);
    const [isPdfLoading, setIsPdfLoading] = useState(false);

    const getCurrentCode = () => {
        if (activeTab === 'part1') return code.part1;
        if (activeTab === 'part2') return code.part2;
        return code.full;
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(getCurrentCode());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const content = getCurrentCode();
        // Generate filename: e.g., "Income_Statement_part1.html" or "Balance_Sheet.html"
        const safeTitle = title.replace(/ HTML/i, '').trim().replace(/\s+/g, '_');
        const suffix = activeTab === 'full' ? '' : `_${activeTab}`;
        const filename = `Financeflow_${safeTitle}${suffix}.html`;

        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handlePdfDownload = async () => {
        if (isPdfLoading) return;
        setIsPdfLoading(true);
        const content = getCurrentCode();
        
        try {
            // Dynamic import to ensure it loads from the CDN defined in importmap
            // Cast module to 'any' immediately to bypass TS checks on .default property
            // @ts-ignore
            const html2pdfModule: any = await import('html2pdf.js');
            const html2pdf = html2pdfModule.default || html2pdfModule;

            // Create an iframe to isolate styles and render the HTML content
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.left = '-10000px';
            iframe.style.top = '0';
            iframe.style.width = '1000px'; // Set a fixed width to ensure the layout matches the design
            iframe.style.height = '100%';
            iframe.style.border = 'none';
            document.body.appendChild(iframe);

            const doc = iframe.contentDocument || iframe.contentWindow?.document;
            if (!doc) {
                throw new Error("Could not access iframe document");
            }

            doc.open();
            doc.write(content);
            doc.close();

            // Allow some time for fonts and styles to render
            setTimeout(() => {
                const element = doc.body; 
                
                // Inject a dark background to ensure the glassmorphism (white text) is visible on the PDF
                // The generated code expects a dark background context usually provided by the host app or its own container styles
                doc.body.style.backgroundColor = '#1a1a1a'; 
                doc.body.style.margin = '0';
                doc.body.style.padding = '0';
                doc.body.style.minHeight = '100vh';

                const safeTitle = title.replace(/ HTML/i, '').trim().replace(/\s+/g, '_');
                const suffix = activeTab === 'full' ? '' : `_${activeTab}`;

                // Use 'any' type to bypass strict type checking for the library options
                const opt: any = {
                    margin: [10, 10, 10, 10], // top, left, bottom, right
                    filename: `Financeflow_${safeTitle}${suffix}.pdf`,
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: { scale: 2, useCORS: true, logging: false, windowWidth: 1000 },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };

                // html2pdf is typed as any via inference from html2pdfModule: any, preventing 'not callable' errors
                html2pdf().set(opt).from(element).save().then(() => {
                    document.body.removeChild(iframe);
                    setIsPdfLoading(false);
                }).catch((err: any) => {
                    console.error("PDF generation failed", err);
                    document.body.removeChild(iframe);
                    setIsPdfLoading(false);
                });
            }, 800); // 800ms wait
        } catch (error) {
            console.error("Failed to load html2pdf or generate PDF", error);
            setIsPdfLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-lg dark:shadow-2xl mt-8 transition-colors">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3 mb-4 md:mb-0">
                    <Code className="text-blue-600 dark:text-blue-400" size={20} />
                    <span className="font-semibold text-gray-900 dark:text-white">{title}</span>
                </div>
                
                <div className="flex space-x-1 bg-gray-200 dark:bg-gray-900 p-1 rounded-lg">
                    <button 
                        onClick={() => setActiveTab('full')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === 'full' ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        Full Code
                    </button>
                    <button 
                        onClick={() => setActiveTab('part1')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center space-x-1 ${activeTab === 'part1' ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        <span>Part 1</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('part2')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center space-x-1 ${activeTab === 'part2' ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        <span>Part 2</span>
                    </button>
                </div>
            </div>

            <div className="relative">
                <div className="absolute top-0 right-0 p-2 z-10 flex space-x-2">
                    <button 
                        onClick={handlePdfDownload}
                        disabled={isPdfLoading}
                        className="flex items-center space-x-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-white px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-xs transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Download as PDF"
                    >
                        {isPdfLoading ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                        <span className="hidden sm:inline">PDF</span>
                    </button>

                    <button 
                        onClick={handleDownload}
                        className="flex items-center space-x-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-white px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-xs transition-all shadow-lg"
                        title={`Download ${activeTab === 'full' ? 'Full' : activeTab === 'part1' ? 'Part 1' : 'Part 2'} HTML`}
                    >
                        <Download size={14} />
                        <span className="hidden sm:inline">HTML</span>
                    </button>

                    <button 
                        onClick={handleCopy}
                        className="flex items-center space-x-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-white px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-xs transition-all shadow-lg"
                    >
                        {copied ? <Check size={14} className="text-green-500 dark:text-green-400" /> : <Copy size={14} />}
                        <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                </div>
                
                <div className="p-4 bg-gray-50 dark:bg-[#0d1117] overflow-auto max-h-[400px]">
                    <pre className="text-xs font-mono text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-all pt-8">
                        {getCurrentCode()}
                    </pre>
                </div>
            </div>
            
            <div className="p-3 bg-gray-50/50 dark:bg-gray-800/50 text-xs text-gray-500 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <span>
                    {activeTab === 'full' ? 'Contains complete HTML structure.' : 
                     activeTab === 'part1' ? 'Contains CSS and first half. Paste in first Embed block.' : 
                     'Contains second half and closing tags. Paste in second Embed block.'}
                </span>
                <span className="flex items-center space-x-1">
                    <Scissors size={12} />
                    <span>Webflow Optimized</span>
                </span>
            </div>
        </div>
    );
};

export default CodeOutput;