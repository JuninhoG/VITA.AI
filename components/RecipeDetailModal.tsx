import React from 'react';
import { Recipe, ShoppingItem } from '../types';
import { FireIcon, ClockIcon, SparklesIcon, DownloadIcon, PlusIcon, CheckIcon } from './Icons';
import { generateRecipePDF } from '../services/pdfService';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  shoppingList: ShoppingItem[];
  onToggleShoppingItem: (item: ShoppingItem) => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({ recipe, onClose, shoppingList, onToggleShoppingItem }) => {
  if (!recipe) return null;

  const handleDownloadPDF = () => {
    generateRecipePDF(recipe);
  };

  const isItemInCart = (ingredientName: string) => {
      return shoppingList.some(item => item.name === ingredientName && item.recipeId === recipe.id);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center px-0 sm:px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
      
      <div className="relative bg-white w-full max-w-3xl h-[95vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-3xl overflow-y-auto shadow-2xl animate-slide-up scroll-smooth">
        
        {/* Floating Header Actions */}
        <div className="absolute top-4 right-4 z-20 flex gap-2">
            <button 
                onClick={handleDownloadPDF}
                className="p-2.5 bg-white/90 hover:bg-white text-gray-700 rounded-full backdrop-blur-sm transition-all shadow-sm hover:shadow-md group"
                title="Descargar PDF"
            >
                 <DownloadIcon className="w-5 h-5 group-hover:text-brand-600" />
            </button>
            <button 
                onClick={onClose}
                className="p-2.5 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-sm transition-all"
            >
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        {/* Hero Image */}
        <div className="h-72 sm:h-96 w-full relative bg-gray-900">
             <img 
                src={recipe.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80`} 
                alt={recipe.title}
                className="w-full h-full object-cover opacity-90"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
             <div className="absolute bottom-0 left-0 p-6 sm:p-10 text-white w-full">
                 <div className="flex flex-wrap gap-2 mb-4">
                     {recipe.tags.slice(0, 3).map((tag, idx) => (
                         <span key={idx} className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold border border-white/10 tracking-wide uppercase">
                             {tag}
                         </span>
                     ))}
                     {recipe.isAI && (
                         <span className="px-3 py-1 rounded-full bg-brand-500/90 backdrop-blur-md text-xs font-bold border border-brand-400 flex items-center shadow-lg shadow-brand-900/20">
                             <SparklesIcon className="w-3 h-3 mr-1 text-yellow-200"/>
                             VITA AI
                         </span>
                     )}
                 </div>
                 <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-3 font-sans">{recipe.title}</h2>
                 <p className="text-gray-200 text-base sm:text-lg line-clamp-2 font-light max-w-2xl">{recipe.description}</p>
             </div>
        </div>

        <div className="p-6 sm:p-10">
            {/* VITA Tip Section */}
            {recipe.nutritionTip && (
              <div className="mb-10 bg-gradient-to-br from-brand-50 to-emerald-50 rounded-2xl p-6 border border-brand-100 shadow-sm flex gap-5 items-start relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-brand-100 rounded-full opacity-50 blur-2xl"></div>
                  <div className="flex-shrink-0 p-3 bg-white rounded-full text-brand-600 shadow-sm z-10">
                      <SparklesIcon className="w-6 h-6" />
                  </div>
                  <div className="z-10">
                      <h4 className="text-sm font-bold text-brand-800 uppercase tracking-wider mb-2">VITA Expert Insight</h4>
                      <p className="text-base text-brand-900 leading-relaxed font-medium italic">
                          "{recipe.nutritionTip}"
                      </p>
                  </div>
              </div>
            )}

            {/* Macros Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                <div className="col-span-2 sm:col-span-1 bg-gray-900 text-white p-5 rounded-2xl shadow-lg flex flex-col justify-center items-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-50"></div>
                    <div className="relative z-10 text-center">
                        <FireIcon className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                        <span className="block text-4xl font-black tracking-tighter">{recipe.macros.calories}</span>
                        <span className="text-xs text-gray-400 uppercase font-bold tracking-widest">Kcal</span>
                    </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-blue-500 uppercase mb-1 tracking-wider">Proteína</span>
                    <span className="text-2xl font-black text-gray-800">{recipe.macros.protein}g</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-gray-400 uppercase mb-1 tracking-wider">Carbs</span>
                    <span className="text-2xl font-black text-gray-800">{recipe.macros.carbs}g</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-gray-400 uppercase mb-1 tracking-wider">Grasas</span>
                    <span className="text-2xl font-black text-gray-800">{recipe.macros.fats}g</span>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
                {/* Ingredients */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-bold text-gray-900">Ingredientes</h3>
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                            {recipe.ingredients?.length || 0} items
                        </span>
                    </div>
                    
                    <div className="space-y-3">
                        {recipe.ingredients?.map((ing, i) => {
                            const inCart = isItemInCart(ing.name);
                            return (
                                <div 
                                    key={i} 
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${inCart ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100 hover:border-brand-200'}`}
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <button 
                                            onClick={() => onToggleShoppingItem({
                                                id: `${recipe.id}-${ing.name}`,
                                                name: ing.name,
                                                amount: ing.amount,
                                                recipeId: recipe.id,
                                                recipeTitle: recipe.title,
                                                checked: false
                                            })}
                                            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors flex-shrink-0 ${inCart ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-transparent hover:border-brand-400'}`}
                                        >
                                            <CheckIcon className="w-4 h-4" />
                                        </button>
                                        <div className="min-w-0">
                                            <p className={`font-medium truncate ${inCart ? 'text-green-800' : 'text-gray-800'}`}>{ing.name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{ing.amount}</p>
                                        </div>
                                    </div>
                                    
                                    {!inCart && (
                                        <button 
                                            onClick={() => onToggleShoppingItem({
                                                id: `${recipe.id}-${ing.name}`,
                                                name: ing.name,
                                                amount: ing.amount,
                                                recipeId: recipe.id,
                                                recipeTitle: recipe.title,
                                                checked: false
                                            })}
                                            className="text-gray-400 hover:text-brand-600 transition-colors"
                                            title="Agregar a lista de compras"
                                        >
                                            <PlusIcon className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-xs text-gray-400 mt-4 italic flex items-center">
                        <SparklesIcon className="w-3 h-3 mr-1" />
                        Tip: Marca los ingredientes que te faltan para agregarlos a tu lista de compras.
                    </p>
                </div>

                {/* Instructions */}
                <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                        Preparación
                        <div className="ml-auto flex items-center text-sm font-normal text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                            <ClockIcon className="w-4 h-4 mr-1.5" />
                            {recipe.prepTimeMinutes} min
                        </div>
                    </h3>
                    <div className="space-y-0 relative pl-4 border-l-2 border-gray-100">
                        {recipe.instructions?.map((step, i) => (
                            <div key={i} className="relative pb-8 group last:pb-0">
                                <div className="absolute -left-[21px] top-0 w-8 h-8 rounded-full bg-white border-2 border-gray-200 text-gray-400 font-bold text-xs flex items-center justify-center z-10 group-hover:border-brand-500 group-hover:text-brand-600 group-hover:scale-110 transition-all shadow-sm">
                                    {i + 1}
                                </div>
                                <div className="pl-6">
                                    <p className="text-gray-700 text-base leading-relaxed font-medium">
                                        {step}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};