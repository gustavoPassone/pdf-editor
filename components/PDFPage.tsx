import React, { useEffect, useRef, useState } from 'react';
import { PDFPageProxy, TextBlock } from '../types';

declare const pdfjsLib: any;

interface PDFPageProps {
  page: PDFPageProxy;
  scale: number;
  onTextClick: (textBlock: TextBlock) => void;
  modifications: TextBlock[]; // Blocks that have been edited
}

export const PDFPage: React.FC<PDFPageProps> = ({ page, scale, onTextClick, modifications }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const renderPage = async () => {
      if (!page || !canvasRef.current || !textLayerRef.current) return;

      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        // Render PDF to Canvas
        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };
        
        try {
          await page.render(renderContext).promise;
          
          if (isCancelled) return;

          // Render Text Layer for Selection
          const textContent = await page.getTextContent();
          textLayerRef.current.innerHTML = ''; // Clear previous
          
          // PDF.js utility to render text layer
          // We do this manually to attach events cleanly or use the CSS trick
          // We'll iterate items to create interactive spans
          
          textContent.items.forEach((item: any) => {
             // Create a span for each text item
             // Note: This is a simplified implementation. A full implementation would use pdfjsLib.renderTextLayer
             // However, for "Select and Edit", we want direct DOM access to specific lines.
             
             // PDF coordinates need to be transformed to viewport coordinates
             // PDF.js provides the transform matrix in item.transform [scaleX, skewY, skewX, scaleY, tx, ty]
             
             const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
             const fontHeight = Math.sqrt((tx[2] * tx[2]) + (tx[3] * tx[3]));
             
             // This assumes horizontal text mainly. 
             // We use the simpler method: just use the viewport helpers if possible, 
             // but here we manually construct simplified spans for clicking.
             
             // NOTE: Since accurate text positioning is hard manually, we will use a hybrid:
             // We let the user click roughly where text is. 
             
             const span = document.createElement('span');
             span.textContent = item.str;
             // Basic styling to match PDF somewhat
             span.style.left = `${tx[4]}px`;
             span.style.top = `${tx[5] - fontHeight}px`; // PDF y is bottom-up usually, but transformed tx[5] is top-down in viewport
             span.style.fontSize = `${fontHeight}px`;
             span.style.fontFamily = item.fontName || 'sans-serif';
             span.style.position = 'absolute';
             span.style.color = 'transparent'; // Hidden text, but selectable
             span.style.cursor = 'pointer';
             span.style.transform = `scaleX(${1})`; // Simplified
             
             // Attach data for the editor
             span.onclick = (e) => {
               e.stopPropagation();
               const rect = span.getBoundingClientRect();
               // We need relative coords for the page
               const pageRect = textLayerRef.current?.getBoundingClientRect();
               if (!pageRect) return;

               onTextClick({
                 id: `${page.pageNumber}-${tx[4]}-${tx[5]}`, // unique-ish id
                 x: tx[4],
                 y: tx[5] - fontHeight,
                 width: item.width * scale, // approx
                 height: fontHeight,
                 text: item.str,
                 fontSize: fontHeight,
                 fontFamily: item.fontName,
                 pageNumber: page.pageNumber
               });
             };

             textLayerRef.current?.appendChild(span);
          });

          setRendered(true);

        } catch (error) {
          console.error("Error rendering page", error);
        }
      }
    };

    renderPage();

    return () => {
      isCancelled = true;
    };
  }, [page, scale]);

  return (
    <div className="relative shadow-lg mb-8 bg-white transition-transform origin-top" style={{ width: 'fit-content', height: 'fit-content' }}>
      <canvas ref={canvasRef} className="block" />
      
      {/* Interactive invisible text layer from original PDF */}
      <div 
        ref={textLayerRef} 
        className="pdf-text-layer absolute inset-0 z-10"
      />

      {/* Modifications Overlay (White-out + New Text) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {modifications
          .filter(m => m.pageNumber === page.pageNumber)
          .map((mod) => (
          <div
            key={mod.id}
            className="absolute bg-white pointer-events-auto flex items-center whitespace-pre"
            style={{
              left: mod.x,
              top: mod.y,
              // If deleted, we just show a white box. If text, we show text.
              minWidth: mod.width, 
              minHeight: mod.height,
              fontSize: mod.fontSize,
              // Use a generic font stack that looks like PDF fonts
              fontFamily: mod.fontFamily || 'sans-serif',
              color: 'black',
              padding: '0 2px',
              border: '1px dashed transparent', // Hover effect could be added
              zIndex: 30
            }}
            onClick={(e) => {
               e.stopPropagation();
               // Allow re-editing the modification
               onTextClick(mod);
            }}
          >
            {mod.isDeleted ? null : mod.text}
          </div>
        ))}
      </div>
    </div>
  );
};