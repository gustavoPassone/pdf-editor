import React, { useState } from 'react';
import { Wand2, Check, X, Trash2, Loader2, Sparkles } from 'lucide-react';
import { Button } from './Button';
import { fixGrammar, makeProfessional, summarizeText } from '../services/geminiService';

interface EditorToolbarProps {
  text: string;
  onSave: (newText: string) => void;
  onCancel: () => void;
  onDelete: () => void;
  position: { x: number; y: number };
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ 
  text, 
  onSave, 
  onCancel, 
  onDelete,
  position 
}) => {
  const [editedText, setEditedText] = useState(text);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAIAction = async (action: (t: string) => Promise<string>) => {
    setIsProcessing(true);
    try {
      const result = await action(editedText);
      setEditedText(result);
    } catch (error) {
      console.error("AI Action Failed", error);
      // Ideally show toast
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div 
      className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 p-3 flex flex-col gap-3 w-80 animate-in fade-in zoom-in duration-200"
      style={{ 
        left: Math.min(window.innerWidth - 340, Math.max(20, position.x)), 
        top: Math.max(20, position.y - 180) // Position above the selection
      }}
    >
      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-brand-500" />
          Edit Text
        </h3>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <textarea
        value={editedText}
        onChange={(e) => setEditedText(e.target.value)}
        className="w-full min-h-[80px] text-sm p-2 border border-slate-300 rounded focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none resize-y"
        placeholder="Type here..."
      />

      <div className="flex flex-wrap gap-2">
         <Button 
          variant="secondary" 
          size="sm" 
          onClick={() => handleAIAction(fixGrammar)}
          disabled={isProcessing}
          className="text-xs"
        >
          {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3 mr-1" />}
          Fix Grammar
        </Button>
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={() => handleAIAction(makeProfessional)}
          disabled={isProcessing}
          className="text-xs"
        >
          Formal
        </Button>
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={() => handleAIAction(summarizeText)}
          disabled={isProcessing}
          className="text-xs"
        >
          Shorten
        </Button>
      </div>

      <div className="flex justify-between pt-2 border-t border-slate-100">
        <Button variant="ghost" size="sm" onClick={onDelete} className="text-red-600 hover:bg-red-50 hover:text-red-700 px-2">
          <Trash2 className="w-4 h-4" />
        </Button>
        <div className="flex gap-2">
           <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={() => onSave(editedText)}>
            <Check className="w-4 h-4 mr-1" />
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
};