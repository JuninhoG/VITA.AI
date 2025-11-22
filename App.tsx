import React, { useState, useEffect } from 'react';
import { Category, Recipe, ShoppingItem } from './types';
import { RecipeCard } from './components/RecipeCard';
import { AIChatModal } from './components/AIChatModal';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { ShoppingListModal } from './components/ShoppingListModal';
import { SearchIcon, SparklesIcon, ChefIcon, HeartIcon, FireIcon, BoltIcon, CartIcon } from './components/Icons';

// Initial Mock Data
const MOCK_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Bowl Proteico de Pollo',
    description: 'Pechuga de pollo a la parrilla con quinoa, aguacate y vegetales frescos.',
    prepTimeMinutes: 20,
    macros: { calories: 420, protein: 35, carbs: 45, fats: 12, fiber: 8, sugar: 2 },
    tags: ['Fit', 'Almuerzo', 'Alto en proteína'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { name: 'Pechuga de pollo', amount: '150g' }, 
      { name: 'Quinoa cocida', amount: '100g' },
      { name: 'Aguacate', amount: '1/2 unidad' }
    ],
    instructions: ['Cocinar quinoa siguiendo instrucciones del paquete.', 'Sazonar la pechuga de pollo y grillar hasta que esté dorada.', 'Cortar el aguacate y vegetales.', 'Servir todo en un bowl decorando con semillas.'],
    nutritionTip: 'La quinoa es una fuente de proteína completa, ideal para la recuperación muscular.'
  },
  {
    id: '2',
    title: 'Panqueques de Avena',
    description: 'Torre de panqueques esponjosos sin harina, endulzados con stevia y frutos rojos.',
    prepTimeMinutes: 15,
    macros: { calories: 340, protein: 18, carbs: 50, fats: 8, fiber: 6, sugar: 5 },
    tags: ['Desayuno', 'Dulce', 'Vegetariano'],
    imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    ingredients: [{ name: 'Avena', amount: '50g' }, { name: 'Huevo', amount: '2' }, { name: 'Frutos rojos', amount: '30g' }],
    instructions: ['Procesar la avena con los huevos y endulzante.', 'Cocinar en sartén antiadherente vuelta y vuelta.', 'Servir con los frutos rojos encima.'],
    nutritionTip: 'Sustituir la harina por avena aumenta la fibra y mantiene la saciedad por más tiempo.'
  },
  {
    id: '3',
    title: 'Wrap de Atún y Aguacate',
    description: 'Rápido, fresco y lleno de omega-3. Ideal para un almuerzo ligero.',
    prepTimeMinutes: 10,
    macros: { calories: 380, protein: 28, carbs: 30, fats: 15, fiber: 5, sugar: 1 },
    tags: ['Rápido', 'Almuerzo', 'Pescatariano'],
    imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    ingredients: [{ name: 'Atún al natural', amount: '1 lata' }, { name: 'Tortilla integral', amount: '1' }, { name: 'Aguacate', amount: '1/4' }],
    instructions: ['Escurrir bien el atún.', 'Pisar el aguacate y mezclar con el atún.', 'Rellenar el wrap y enrollar.'],
    nutritionTip: 'El atún aporta Omega-3, esencial para la salud cardiovascular y cerebral.'
  },
  {
    id: '4',
    title: 'Bowl de Yogurt Proteico',
    description: 'Yogurt griego con granola casera, semillas de chía y arándanos.',
    prepTimeMinutes: 5,
    macros: { calories: 290, protein: 22, carbs: 35, fats: 6, fiber: 4, sugar: 8 },
    tags: ['Snack', 'Desayuno', 'Rápido'],
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    ingredients: [{ name: 'Yogurt Griego', amount: '200g' }, { name: 'Frutos rojos', amount: '50g' }, { name: 'Granola', amount: '30g' }],
    instructions: ['Servir yogurt en un bowl.', 'Agregar la granola para el toque crocante.', 'Decorar con frutas frescas.'],
    nutritionTip: 'El yogurt griego tiene el doble de proteína que el normal. Perfecto para post-entreno.'
  }
];

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [recipes, setRecipes] = useState<Recipe[]>(MOCK_RECIPES);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals State
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  
  // Shopping List State
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);

  // --- Handlers ---

  const handleRecipesGenerated = (newRecipes: Recipe[]) => {
    setRecipes(prev => [...newRecipes, ...prev]);
    // We don't scroll automatically now because the chat stays open
  };

  const handleUpdateRecipe = (id: string, updates: Partial<Recipe>) => {
    setRecipes(prevRecipes => 
      prevRecipes.map(recipe => 
        recipe.id === id ? { ...recipe, ...updates } : recipe
      )
    );
    if (selectedRecipe?.id === id) {
        setSelectedRecipe(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  // Toggle item in shopping list (Add/Remove)
  const handleToggleShoppingItem = (item: ShoppingItem) => {
    setShoppingList(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.filter(i => i.id !== item.id);
      } else {
        return [...prev, item];
      }
    });
  };

  const handleRemoveShoppingItem = (id: string) => {
    setShoppingList(prev => prev.filter(i => i.id !== id));
  };

  const handleClearShoppingList = () => {
    setShoppingList([]);
  };

  // View recipe from chat
  const handleViewRecipeFromChat = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setIsAIModalOpen(false); // Close chat to view recipe? Or we could keep it? Let's close for focus.
  };

  const categories = Object.values(Category);

  const filteredRecipes = recipes.filter(r => {
    const matchesCategory = activeCategory === 'All' || r.tags.some(t => t.toLowerCase() === activeCategory.toLowerCase() || t.includes(activeCategory));
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0 font-sans">
      
      {/* --- HEADER --- */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth'})}>
            <div className="w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-brand-200 shadow-lg transform rotate-3">V</div>
            <span className="font-bold text-xl tracking-tight text-gray-900">VITA<span className="text-brand-500">.AI</span></span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-500">
            <a href="#" className="hover:text-brand-600 transition-colors">Inicio</a>
            <a href="#recipes-grid" className="text-brand-600">Recetas</a>
            <button onClick={() => setIsShoppingListOpen(true)} className="hover:text-brand-600 transition-colors">Lista de Compras</button>
          </div>

          <div className="flex items-center gap-3">
            <button 
                className="relative p-2 text-gray-500 hover:text-brand-600 transition-colors bg-gray-50 hover:bg-gray-100 rounded-full"
                onClick={() => setIsShoppingListOpen(true)}
            >
              <CartIcon className="w-5 h-5" />
              {shoppingList.length > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white">
                      {shoppingList.length}
                  </span>
              )}
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gray-200 to-gray-300 border-2 border-white shadow-sm overflow-hidden cursor-pointer">
               <img src="https://picsum.photos/seed/user/100/100" alt="User" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        
        {/* --- HERO SECTION --- */}
        <section className="relative bg-brand-50 overflow-hidden">
          {/* Decorative Blobs */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-brand-200 rounded-full blur-3xl opacity-50 mix-blend-multiply animate-blob"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-emerald-200 rounded-full blur-3xl opacity-50 mix-blend-multiply animate-blob animation-delay-2000"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 flex flex-col md:flex-row items-center">
             <div className="md:w-1/2 text-center md:text-left mb-12 md:mb-0">
                <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-white shadow-sm text-brand-700 text-xs font-bold mb-6 border border-brand-100 backdrop-blur-sm">
                  <SparklesIcon className="w-3.5 h-3.5 mr-1.5" />
                  POTENCIADO POR GEMINI 2.5
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] mb-6 tracking-tight">
                  Comé bien. <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-emerald-500">Entrená mejor.</span>
                </h1>
                <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto md:mx-0 leading-relaxed">
                  VITA A.I. es tu nutricionista de bolsillo. Habla con nuestro agente experto, genera recetas a medida y crea tu lista de compras en segundos.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <button 
                    onClick={() => setIsAIModalOpen(true)}
                    className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold shadow-xl shadow-brand-200 hover:shadow-2xl hover:shadow-brand-300 transition-all transform hover:-translate-y-1 flex items-center justify-center"
                  >
                    <SparklesIcon className="w-5 h-5 mr-2" />
                    Hablar con VITA
                  </button>
                  <button 
                    onClick={() => document.getElementById('recipes-grid')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-8 py-4 bg-white text-gray-700 hover:bg-gray-50 rounded-2xl font-bold border border-gray-200 transition-colors"
                  >
                    Ver Recetas
                  </button>
                </div>
             </div>
             
             <div className="md:w-1/2 relative w-full max-w-lg mx-auto">
                <div className="relative z-10 transform rotate-3 hover:rotate-0 transition-transform duration-700 ease-out">
                    <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white">
                        <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80" alt="Healthy Food" className="w-full object-cover h-full" />
                    </div>
                    
                    {/* Floating Badge 1 */}
                    <div className="absolute top-8 -left-6 bg-white p-3 rounded-2xl shadow-xl flex items-center gap-3 animate-float">
                        <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-500">
                            <FireIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Calorías</p>
                            <p className="text-base font-bold text-gray-900">Exactas</p>
                        </div>
                    </div>
                     {/* Floating Badge 2 */}
                    <div className="absolute bottom-10 -right-6 bg-white p-3 rounded-2xl shadow-xl flex items-center gap-3 animate-float animation-delay-2000">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-500">
                            <BoltIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Proteína</p>
                            <p className="text-base font-bold text-gray-900">Maximizada</p>
                        </div>
                    </div>
                </div>
             </div>
          </div>
        </section>

        {/* --- FILTERS & SEARCH --- */}
        <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 py-4 shadow-sm transition-all">
           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="relative group">
                  <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-brand-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Busca por ingrediente (ej: 'pollo', 'avena')..." 
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-400 focus:border-transparent outline-none transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
              </div>
              
              <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar mask-image-linear-gradient">
                 <button 
                   onClick={() => setActiveCategory('All')}
                   className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all transform active:scale-95 ${activeCategory === 'All' ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                 >
                    Todo
                 </button>
                 {categories.map(cat => (
                   <button 
                     key={cat}
                     onClick={() => setActiveCategory(cat)}
                     className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all transform active:scale-95 ${activeCategory === cat ? 'bg-brand-500 text-white shadow-lg shadow-brand-200' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                   >
                     {cat}
                   </button>
                 ))}
              </div>
           </div>
        </section>

        {/* --- RECIPE GRID --- */}
        <section id="recipes-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
           <div className="flex flex-col sm:flex-row justify-between items-end mb-8 gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Tu Colección Fitness</h2>
                <p className="text-gray-500 mt-2 text-sm sm:text-base">Recetas diseñadas para potenciar tu rendimiento.</p>
              </div>
           </div>

           {filteredRecipes.length === 0 ? (
             <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center">
               <div className="bg-gray-50 p-6 rounded-full mb-4">
                    <ChefIcon className="w-12 h-12 text-gray-300" />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-2">No encontramos esa receta</h3>
               <p className="text-gray-500 mb-8 max-w-sm">Intenta con otros términos o pídele a VITA AI que cree algo nuevo para ti.</p>
               <button 
                  onClick={() => setIsAIModalOpen(true)}
                  className="px-8 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-200 flex items-center"
               >
                 <SparklesIcon className="w-5 h-5 mr-2" />
                 Crear receta mágica
               </button>
             </div>
           ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                {filteredRecipes.map(recipe => (
                  <div key={recipe.id} className="h-full">
                    <RecipeCard 
                      recipe={recipe} 
                      onClick={setSelectedRecipe} 
                      onUpdateRecipe={handleUpdateRecipe}
                    />
                  </div>
                ))}
             </div>
           )}
        </section>

      </main>

      {/* --- MOBILE BOTTOM NAV --- */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 z-50 pb-safe safe-area-pb">
         <div className="flex justify-around items-center h-16">
            <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth'})}
                className="flex flex-col items-center text-brand-600 p-2"
            >
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
                  <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
               </svg>
            </button>
            
            <button 
                className="flex flex-col items-center text-gray-400 hover:text-brand-600 transform -translate-y-4"
                onClick={() => setIsAIModalOpen(true)}
            >
               <div className="w-14 h-14 bg-brand-600 rounded-full flex items-center justify-center shadow-xl shadow-brand-200 text-white ring-4 ring-white">
                 <SparklesIcon className="w-7 h-7" />
               </div>
            </button>

            <button 
                onClick={() => setIsShoppingListOpen(true)}
                className="flex flex-col items-center text-gray-400 hover:text-brand-600 p-2 relative"
            >
               <CartIcon className="w-6 h-6" />
               {shoppingList.length > 0 && (
                  <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
               )}
            </button>
         </div>
      </nav>

      {/* --- MODALS --- */}
      <AIChatModal 
        isOpen={isAIModalOpen} 
        onClose={() => setIsAIModalOpen(false)} 
        onRecipesGenerated={handleRecipesGenerated}
        onViewRecipe={handleViewRecipeFromChat}
        onUpdateRecipe={handleUpdateRecipe}
      />
      
      <RecipeDetailModal 
        recipe={selectedRecipe} 
        onClose={() => setSelectedRecipe(null)}
        shoppingList={shoppingList}
        onToggleShoppingItem={handleToggleShoppingItem}
      />

      <ShoppingListModal
        isOpen={isShoppingListOpen}
        onClose={() => setIsShoppingListOpen(false)}
        items={shoppingList}
        onRemoveItem={handleRemoveShoppingItem}
        onClearList={handleClearShoppingList}
      />

    </div>
  );
};

export default App;