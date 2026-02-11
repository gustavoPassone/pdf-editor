import React, { useState, useEffect, useCallback } from 'react';
import { Upload, FileText, Download, ZoomIn, ZoomOut, AlertCircle } from 'lucide-react';
import { PDFPage } from './components/PDFPage';
import { EditorToolbar } from './components/EditorToolbar';
import { Button } from './components/Button';
import { PDFMetadata, PDFPageProxy, TextBlock } from './types';
// @ts-ignore
import { jsPDF } from "jspdf"; 
// Note: jsPDF is imported from CDN in index.html generally, but here we can try dynamic import or rely on global if strictly needed. 
// For better stability in this environment without complex bundlers, we might rely on html2canvas approach for simplicity or simple text overlay.
// However, the prompt asks for code files. I'll assume standard npm ecosystem is mimicked or I can use a global.

const App: React.FC = () => {
  const [pdfDocument, setPdfDocument] = useState<any>(null);
  const [pages, setPages] = useState<PDFPageProxy[]>([]);
  const [scale, setScale] = useState(1.2);
  const [metadata, setMetadata] = useState<PDFMetadata | null>(null);
  const [activeBlock, setActiveBlock] = useState<TextBlock | null>(null);
  const [modifications, setModifications] = useState<TextBlock[]>([]);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);

  // Load PDF from file input
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      // @ts-ignore
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      setPdfDocument(pdf);
      setMetadata({
        numPages: pdf.numPages,
        fileName: file.name
      });

      // Load all pages
      const loadedPages: PDFPageProxy[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        loadedPages.push(page);
      }
      setPages(loadedPages);
      setModifications([]); // Reset mods
    } catch (error) {
      console.error("Error loading PDF:", error);
      alert("Failed to load PDF. Please try a valid PDF file.");
    }
  };

  const handleTextClick = useCallback((block: TextBlock) => {
    // Check if this block is already modified
    const existingMod = modifications.find(m => m.id === block.id);
    const targetBlock = existingMod || block;

    setActiveBlock(targetBlock);
    
    // Calculate screen position for toolbar
    // We can't rely solely on x/y because of scrolling. 
    // We'll use the event click position from the child mostly, but passing it up is cleaner.
    // For now, center it roughly or use fixed logic. 
    // Actually, let's use a simpler approach: Place it relative to viewport center or mouse.
    // Ideally, `handleTextClick` would receive the event, but we passed the block.
    // Let's just put it in the center of the screen or near the top of the viewport.
    
    setToolbarPosition({
      x: window.innerWidth / 2 - 160, // Centered width
      y: window.innerHeight / 2 - 100
    });
  }, [modifications]);

  const handleSaveModification = (newText: string) => {
    if (!activeBlock) return;

    const newMod: TextBlock = {
      ...activeBlock,
      text: newText,
      isDeleted: false
    };

    setModifications(prev => {
      const filtered = prev.filter(m => m.id !== activeBlock.id);
      return [...filtered, newMod];
    });
    setActiveBlock(null);
  };

  const handleDeleteBlock = () => {
    if (!activeBlock) return;
    
    const deleteMod: TextBlock = {
      ...activeBlock,
      text: '',
      isDeleted: true // Mark as deleted (white box)
    };

    setModifications(prev => {
      const filtered = prev.filter(m => m.id !== activeBlock.id);
      return [...filtered, deleteMod];
    });
    setActiveBlock(null);
  };

  // Export Logic: Basic "Print" approach
  // A true PDF reconstruction is extremely complex. 
  // We will trigger the browser print dialog which, if styled correctly, produces a flat PDF.
  const handleExport = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shadow-sm z-30 print:hidden">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">PDF Genius</h1>
            <p className="text-xs text-slate-500">AI-Powered Editor</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {metadata && (
             <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
               <span className="text-xs font-medium text-slate-600 truncate max-w-[200px]">{metadata.fileName}</span>
               <span className="text-xs text-slate-400">|</span>
               <span className="text-xs text-slate-500">{metadata.numPages} pages</span>
             </div>
           )}

           <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
             <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="p-1.5 hover:bg-white rounded text-slate-600">
               <ZoomOut className="w-4 h-4" />
             </button>
             <span className="text-xs font-medium w-12 text-center text-slate-600">{Math.round(scale * 100)}%</span>
             <button onClick={() => setScale(s => Math.min(3, s + 0.1))} className="p-1.5 hover:bg-white rounded text-slate-600">
               <ZoomIn className="w-4 h-4" />
             </button>
           </div>

           <Button variant="primary" onClick={handleExport} disabled={!pdfDocument}>
             <Download className="w-4 h-4 mr-2" />
             Export PDF
           </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8 flex justify-center relative print:p-0 print:overflow-visible">
        {!pdfDocument ? (
          <div className="flex flex-col items-center justify-center h-full max-w-md text-center">
             <div className="w-20 h-20 bg-brand-50 rounded-2xl flex items-center justify-center mb-6">
               <Upload className="w-10 h-10 text-brand-600" />
             </div>
             <h2 className="text-2xl font-bold text-slate-800 mb-2">Upload your PDF</h2>
             <p className="text-slate-500 mb-8">Select a PDF file to start editing text, correcting grammar, or rewriting content with AI.</p>
             
             <label className="relative">
               <input 
                 type="file" 
                 accept="application/pdf" 
                 onChange={handleFileUpload} 
                 className="hidden" 
               />
               <span className="inline-flex items-center justify-center rounded-lg font-medium transition-colors bg-brand-600 text-white hover:bg-brand-700 px-6 py-3 cursor-pointer shadow-lg hover:shadow-xl hover:-translate-y-0.5 transform duration-200">
                 Choose File
               </span>
             </label>
          </div>
        ) : (
          <div className="print:w-full">
            <div className="print:hidden mb-4 flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded border border-amber-200 max-w-3xl mx-auto">
               <AlertCircle className="w-5 h-5 flex-shrink-0" />
               <p className="text-sm">
                 <strong>Tip:</strong> Click on any text to edit it. The editor uses a white-out overlay technique. 
                 Complex layout changes (like reflowing whole paragraphs across pages) are not supported in web-only editors.
               </p>
            </div>

            <div className="flex flex-col items-center">
              {pages.map((page) => (
                <PDFPage 
                  key={page.pageNumber} 
                  page={page} 
                  scale={scale} 
                  onTextClick={handleTextClick}
                  modifications={modifications}
                />
              ))}
            </div>
          </div>
        )}

        {/* Floating Editor Toolbar */}
        {activeBlock && (
          <>
            {/* Backdrop to close on click outside */}
            <div 
              className="fixed inset-0 z-40 bg-black/5" 
              onClick={() => setActiveBlock(null)}
            />
            <EditorToolbar
              text={activeBlock.text}
              position={toolbarPosition}
              onSave={handleSaveModification}
              onCancel={() => setActiveBlock(null)}
              onDelete={handleDeleteBlock}
            />
          </>
        )}
      </main>

      {/* Print Styles for Export */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #root, #root * {
            visibility: visible;
          }
          header, .print\\:hidden {
            display: none !important;
          }
          main {
            background: white;
            padding: 0;
            overflow: visible;
          }
          .pdf-page {
            break-after: always;
            page-break-after: always;
            box-shadow: none;
            margin: 0;
          }
          /* Hide scrollbars */
          ::-webkit-scrollbar { display: none; }
        }
      `}</style>
    </div>
  );
};

export default App;