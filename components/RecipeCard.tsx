import React, { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { FireIcon, ClockIcon, BoltIcon, HeartIcon, SparklesIcon } from './Icons';
import { generateRecipeImage, getFallbackImage } from '../services/geminiService';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: (recipe: Recipe) => void;
  onUpdateRecipe?: (id: string, updates: Partial<Recipe>) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick, onUpdateRecipe }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>(recipe.imageUrl || '');
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  // Effect to load AI image if not present
  useEffect(() => {
    // If it's an AI recipe and doesn't have an image URL yet (or assumes the current one is a placeholder)
    const hasRealImage = recipe.imageUrl && recipe.imageUrl.startsWith('data:image');
    
    if (recipe.isAI && !hasRealImage && !isLoadingImage) {
      // Show fallback immediately
      const fallback = getFallbackImage(recipe.title);
      setImageSrc(fallback);

      const fetchImage = async () => {
        setIsLoadingImage(true);
        const base64 = await generateRecipeImage(recipe.title, recipe.description);
        if (base64) {
          setImageSrc(base64);
          // Update the parent state so the modal gets the image
          if (onUpdateRecipe) {
            onUpdateRecipe(recipe.id, { imageUrl: base64 });
          }
        }
        setIsLoadingImage(false);
      };
      fetchImage();
    } else if (recipe.imageUrl) {
         setImageSrc(recipe.imageUrl);
    } else if (!imageSrc) {
         setImageSrc(getFallbackImage(recipe.title));
    }
  }, [recipe, onUpdateRecipe]);

  return (
    <div 
      className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 flex flex-col h-full"
      onClick={() => onClick(recipe)}
    >
      {/* Image Section */}
      <div className="relative w-full h-56 overflow-hidden bg-gray-100">
        {isLoadingImage && (
            <div className="absolute top-3 right-12 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium z-10 flex items-center">
                 <SparklesIcon className="w-3 h-3 mr-1 animate-pulse" />
                 Generando...
            </div>
        )}
        
        <img 
          src={imageSrc} 
          alt={recipe.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        
        <div className="absolute top-3 right-3 z-20">
           <button 
             className={`p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm transition-colors ${isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'}`}
             onClick={(e) => {
               e.stopPropagation();
               setIsFavorite(!isFavorite);
             }}
           >
             <HeartIcon filled={isFavorite} className="w-5 h-5" />
           </button>
        </div>

        {recipe.isAI && (
          <div className="absolute top-3 left-3 px-2 py-1 rounded-full bg-brand-500/90 backdrop-blur-sm text-white text-xs font-semibold flex items-center shadow-sm z-20">
            <SparklesIcon className="w-3 h-3 mr-1" />
            VITA AI
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-20">
             <div className="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-sm text-xs font-medium text-gray-700 flex items-center shadow-sm">
                <ClockIcon className="w-3.5 h-3.5 mr-1 text-gray-500" />
                {recipe.prepTimeMinutes}'
             </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-900 leading-tight mb-2 group-hover:text-brand-600 transition-colors">
          {recipe.title}
        </h3>
        
        <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-grow">
            {recipe.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
           <div className="flex items-center text-gray-700" title="Calorías">
              <FireIcon className="w-4 h-4 mr-1 text-orange-500" />
              <span className="text-xs font-semibold">{recipe.macros.calories}</span>
           </div>
           <div className="h-3 w-px bg-gray-200 mx-2"></div>
           <div className="flex items-center text-gray-700" title="Proteínas">
              <BoltIcon className="w-4 h-4 mr-1 text-blue-500" />
              <span className="text-xs font-semibold">{recipe.macros.protein}g P</span>
           </div>
           <div className="h-3 w-px bg-gray-200 mx-2"></div>
           <div className="flex items-center text-gray-700" title="Carbohidratos">
               <span className="text-xs text-gray-500 font-medium">{recipe.macros.carbs}g C</span>
           </div>
        </div>
      </div>
    </div>
  );
};