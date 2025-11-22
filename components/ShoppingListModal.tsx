import React from 'react';
import { ShoppingItem } from '../types';
import { TrashIcon, DownloadIcon, CartIcon } from './Icons';
import { generateShoppingListPDF } from '../services/pdfService';

interface ShoppingListModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ShoppingItem[];
  onRemoveItem: (id: string) => void;
  onClearList: () => void;
}

export const ShoppingListModal: React.FC<ShoppingListModalProps> = ({ isOpen, onClose, items, onRemoveItem, onClearList }) => {
  if (!isOpen) return null;

  const handleDownloadPDF = () => {
    generateShoppingListPDF(items);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh] animate-scale-in">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 p-6 flex items-center justify-between z-10">
           <div className="flex items-center gap-3">
               <div className="bg-brand-100 p-2 rounded-xl text-brand-600">
                   <CartIcon className="w-6 h-6" />
               </div>
               <div>
                   <h2 className="text-xl font-bold text-gray-900">Lista de Compras</h2>
                   <p className="text-xs text-gray-500">{items.length} productos pendientes</p>
               </div>
           </div>
           <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
           </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 flex-grow bg-gray-50">
            {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-300">
                        <CartIcon className="w-10 h-10" />
                    </div>
                    <h3 className="text-gray-900 font-medium mb-1">Tu lista está vacía</h3>
                    <p className="text-sm text-gray-500 max-w-xs">
                        Agrega ingredientes faltantes desde el detalle de tus recetas favoritas.
                    </p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {items.map(item => (
                        <li key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start justify-between group hover:border-brand-200 transition-colors">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 w-5 h-5 rounded border-2 border-brand-400 flex items-center justify-center bg-brand-50">
                                     {/* Visual checkbox */}
                                     <div className="w-2.5 h-2.5 bg-brand-500 rounded-sm opacity-0"></div>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-800">{item.name}</h4>
                                    <p className="text-sm text-gray-500 font-medium">{item.amount}</p>
                                    {item.recipeTitle && (
                                        <p className="text-[10px] text-gray-400 mt-1 bg-gray-100 inline-block px-2 py-0.5 rounded-full">
                                            Para: {item.recipeTitle}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <button 
                                onClick={() => onRemoveItem(item.id)}
                                className="text-gray-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all"
                                title="Eliminar"
                            >
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-white space-y-3">
                <button 
                    onClick={handleDownloadPDF}
                    className="w-full py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 flex items-center justify-center shadow-lg shadow-brand-100 transition-transform active:scale-[0.98]"
                >
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Descargar PDF
                </button>
                <button 
                    onClick={onClearList}
                    className="w-full py-3 bg-white text-gray-500 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 hover:text-red-500 transition-colors"
                >
                    Vaciar lista
                </button>
            </div>
        )}
      </div>
    </div>
  );
};