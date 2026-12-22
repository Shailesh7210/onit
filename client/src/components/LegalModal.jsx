import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LegalModal() {
  const { legalModal, setLegalModal, cms } = useApp();
  if (!legalModal) return null;

  const isTerms = legalModal === 'terms';
  const title = isTerms ? 'Terms & Conditions' : 'Privacy Policy';
  const content = isTerms ? cms.termsText : cms.privacyText;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full border border-zinc-200 shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-950 text-white">
          <h3 className="font-semibold text-base">{title}</h3>
          <button
            onClick={() => setLegalModal(null)}
            className="p-1 rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 text-sm text-zinc-700 whitespace-pre-line leading-relaxed max-h-[70vh] overflow-y-auto">
          {content}
        </div>
        <div className="px-5 py-3 border-t border-zinc-200 flex justify-end">
          <button
            onClick={() => setLegalModal(null)}
            className="px-4 py-2 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
