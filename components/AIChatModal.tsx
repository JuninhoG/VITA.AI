import React, { useState, useRef, useEffect } from 'react';
import { chatWithVita, generateRecipeImage, getFallbackImage } from '../services/geminiService';
import { Recipe, ChatMessage } from '../types';
import { SparklesIcon, FireIcon, ClockIcon } from './Icons';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecipesGenerated: (recipes: Recipe[]) => void;
  onViewRecipe: (recipe: Recipe) => void;
  onUpdateRecipe: (id: string, updates: Partial<Recipe>) => void;
}

// Internal component to handle individual recipe card logic (image generation)
const ChatRecipeItem: React.FC<{ 
    recipe: Recipe; 
    onClick: (r: Recipe) => void; 
    onImageUpdate: (id: string, url: string) => void; 
}> = ({ recipe, onClick, onImageUpdate }) => {
    const [imageSrc, setImageSrc] = useState<string>(recipe.imageUrl || '');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        // If AI recipe and no specific image yet (or just a placeholder/fallback wasn't set explicitly as final)
        // We check if it starts with data:image to see if it's already generated
        const hasGeneratedImage = recipe.imageUrl && recipe.imageUrl.startsWith('data:image');
        
        if (recipe.isAI && !hasGeneratedImage && !isGenerating) {
            const fallback = getFallbackImage(recipe.title);
            setImageSrc(fallback); // Set fallback immediately while loading
            
            const fetchImage = async () => {
                setIsGenerating(true);
                const base64 = await generateRecipeImage(recipe.title, recipe.description);
                if (base64) {
                    setImageSrc(base64);
                    onImageUpdate(recipe.id, base64);
                }
                setIsGenerating(false);
            };
            fetchImage();
        } else if (!imageSrc) {
             setImageSrc(getFallbackImage(recipe.title));
        }
    }, [recipe]); // We depend on recipe ID mostly

    return (
        <div 
            onClick={() => onClick(recipe)}
            className="bg-white p-3 rounded-xl border border-gray-200 hover:border-brand-300 hover:shadow-md transition-all cursor-pointer flex gap-3 group"
        >
            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                {isGenerating && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 z-10">
                        <SparklesIcon className="w-5 h-5 text-white animate-pulse" />
                    </div>
                )}
                <img 
                    src={imageSrc} 
                    className={`w-full h-full object-cover transition-opacity duration-500 ${isGenerating ? 'opacity-80' : 'opacity-100'}`}
                    alt={recipe.title} 
                />
            </div>
            <div className="flex-grow min-w-0 flex flex-col justify-center">
                <h4 className="font-bold text-gray-900 truncate group-hover:text-brand-600 transition-colors text-base">{recipe.title}</h4>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                    <span className="flex items-center bg-gray-100 px-2 py-0.5 rounded-full"><ClockIcon className="w-3 h-3 mr-1"/> {recipe.prepTimeMinutes}'</span>
                    <span className="flex items-center bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full"><FireIcon className="w-3 h-3 mr-1"/> {recipe.macros.calories}</span>
                </div>
            </div>
            <div className="self-center pr-2">
                <div className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-brand-50 flex items-center justify-center text-gray-300 group-hover:text-brand-500 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export const AIChatModal: React.FC<AIChatModalProps> = ({ isOpen, onClose, onRecipesGenerated, onViewRecipe, onUpdateRecipe }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
        id: 'welcome',
        role: 'assistant',
        text: '¡Hola! Soy VITA A.I. Tu experto personal en nutrición y fitness. ¿En qué puedo ayudarte hoy? Puedo crear planes de comida, calcular macros o responder tus dudas sobre dieta.',
        timestamp: new Date()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input on open
  useEffect(() => {
      if (isOpen) {
          setTimeout(() => inputRef.current?.focus(), 100);
      }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userText = prompt;
    const userMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: userText,
        timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setPrompt('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const { answer, recipes } = await chatWithVita(userText, history);
      
      if (recipes.length > 0) {
          onRecipesGenerated(recipes);
      }

      const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          text: answer,
          recipes: recipes,
          timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
       setMessages(prev => [...prev, {
           id: Date.now().toString(),
           role: 'assistant',
           text: "Lo siento, tuve una interferencia en mi red neuronal. ¿Podrías repetirme eso?",
           timestamp: new Date()
       }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpdate = (id: string, url: string) => {
      onUpdateRecipe(id, { imageUrl: url });
      // We also need to update local state to reflect it if needed, but the child component handles its own display.
      // However, strictly speaking, we should update the recipes in the messages to keep data consistent if the user scrolls back.
      setMessages(prev => prev.map(msg => {
          if (msg.recipes) {
              const updatedRecipes = msg.recipes.map(r => r.id === id ? { ...r, imageUrl: url } : r);
              return { ...msg, recipes: updatedRecipes };
          }
          return msg;
      }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-0 sm:px-4 h-screen sm:h-auto">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="relative bg-gray-50 sm:rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col h-full sm:h-[85vh] transition-transform">
        
        {/* Header */}
        <div className="bg-white border-b border-gray-100 p-4 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="bg-brand-500 w-10 h-10 rounded-full flex items-center justify-center shadow-lg shadow-brand-200 relative">
               <SparklesIcon className="w-6 h-6 text-white" />
               <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
            </div>
            <div>
                <h2 className="text-lg font-bold text-gray-900 leading-none">VITA A.I.</h2>
                <span className="text-xs text-gray-500 font-medium">Asistente Nutricional • Gemini 2.5</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-grow overflow-y-auto p-4 space-y-6 bg-gray-50">
            {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] sm:max-w-[80%] space-y-2`}>
                        <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                            msg.role === 'user' 
                            ? 'bg-brand-600 text-white rounded-br-none' 
                            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                        }`}>
                            {msg.text}
                        </div>

                        {msg.recipes && msg.recipes.length > 0 && (
                            <div className="mt-3 space-y-3 pl-2">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Recetas Generadas:</p>
                                {msg.recipes.map(recipe => (
                                    <ChatRecipeItem 
                                        key={recipe.id} 
                                        recipe={recipe} 
                                        onClick={onViewRecipe}
                                        onImageUpdate={handleImageUpdate}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ))}
            {isLoading && (
                 <div className="flex justify-start animate-pulse">
                    <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-gray-100 shadow-sm flex items-center gap-2">
                        <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0s'}}></div>
                        <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s'}}></div>
                        <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s'}}></div>
                    </div>
                 </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
            <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
                <input
                    ref={inputRef}
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Pregunta sobre nutrición o pide una receta..."
                    className="flex-grow bg-gray-50 text-gray-900 placeholder-gray-400 rounded-2xl py-3.5 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:bg-white border border-gray-200 focus:border-brand-200 transition-all shadow-sm"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !prompt.trim()}
                    className={`absolute right-2 p-2 rounded-xl ${
                        !prompt.trim() ? 'text-gray-300 bg-transparent' : 'bg-brand-600 text-white shadow-md hover:bg-brand-700 hover:scale-105'
                    } transition-all duration-200`}
                >
                    {isLoading ? (
                         <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                        </svg>
                    )}
                </button>
            </form>
        </div>

      </div>
    </div>
  );
};