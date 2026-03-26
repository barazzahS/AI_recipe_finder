import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChefHat, Clock, Utensils, Sparkles, ChevronRight, Refrigerator, X } from 'lucide-react';
import { CameraCapture } from './components/CameraCapture';
import { analyzeFridgeImage, AnalysisResult, Recipe } from './services/gemini';

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = async (base64Image: string) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setSelectedRecipe(null);
    
    try {
      const analysis = await analyzeFridgeImage(base64Image);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <header className="pt-12 pb-8 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-olive/10 text-brand-olive text-sm font-medium mb-6"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI-Powered Meal Planning</span>
        </motion.div>
        <h1 className="text-5xl md:text-6xl font-serif font-bold text-slate-900 mb-4">
          Recipe Explorer
        </h1>
        <p className="text-lg text-slate-600 max-w-lg mx-auto font-serif italic">
          Turn your fridge contents into culinary masterpieces.
        </p>
      </header>

      <main className="max-w-4xl mx-auto px-6">
        {/* Camera/Upload Section */}
        <section className="mb-12">
          <CameraCapture onCapture={handleCapture} />
        </section>

        {/* Loading State */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card-organic p-12 text-center flex flex-col items-center gap-6"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-brand-olive/20 border-t-brand-olive animate-spin" />
                <ChefHat className="w-10 h-10 text-brand-olive absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div>
                <h3 className="text-2xl font-serif italic mb-2">Analyzing your fridge...</h3>
                <p className="text-slate-500">Identifying ingredients and crafting recipes just for you.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 text-red-600 text-center mb-8">
            {error}
          </div>
        )}

        {/* Results Section */}
        {result && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12"
          >
            {/* Detected Ingredients */}
            <div className="card-organic p-8">
              <div className="flex items-center gap-3 mb-6">
                <Refrigerator className="w-6 h-6 text-brand-olive" />
                <h2 className="text-2xl font-serif font-bold">Detected Ingredients</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.detectedIngredients.map((item, idx) => (
                  <span 
                    key={idx}
                    className="px-4 py-2 rounded-full bg-brand-cream text-brand-olive border border-brand-olive/10 text-sm font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Recipe Suggestions */}
            <div>
              <h2 className="text-3xl font-serif font-bold mb-8 text-center">Suggested Recipes</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {result.suggestedRecipes.map((recipe, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ y: -8 }}
                    onClick={() => setSelectedRecipe(recipe)}
                    className="card-organic p-6 text-left flex flex-col h-full group"
                  >
                    <div className="mb-4 aspect-square rounded-2xl bg-brand-cream flex items-center justify-center group-hover:bg-brand-olive/5 transition-colors">
                      <Utensils className="w-12 h-12 text-brand-olive/40" />
                    </div>
                    <h3 className="text-xl font-serif font-bold mb-2 line-clamp-2">{recipe.title}</h3>
                    <div className="mt-auto flex items-center gap-4 text-xs text-slate-500 font-medium uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {recipe.prepTime}
                      </span>
                      <span>{recipe.difficulty}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Recipe Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 md:p-12 overflow-y-auto">
                <button 
                  onClick={() => setSelectedRecipe(null)}
                  className="absolute top-8 right-8 p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>

                <div className="mb-8">
                  <div className="flex items-center gap-4 text-brand-olive text-sm font-medium uppercase tracking-widest mb-4">
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {selectedRecipe.prepTime}</span>
                    <span className="w-1 h-1 rounded-full bg-brand-olive/30" />
                    <span>{selectedRecipe.difficulty} Difficulty</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">
                    {selectedRecipe.title}
                  </h2>
                </div>

                <div className="grid md:grid-cols-2 gap-12">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-brand-olive mb-4">Ingredients</h4>
                    <ul className="space-y-3">
                      {selectedRecipe.ingredients.map((ing, i) => (
                        <li key={i} className="flex items-start gap-3 text-slate-700">
                          <ChevronRight className="w-4 h-4 text-brand-olive mt-1 shrink-0" />
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-brand-olive mb-4">Instructions</h4>
                    <ol className="space-y-6">
                      {selectedRecipe.instructions.map((step, i) => (
                        <li key={i} className="flex gap-4">
                          <span className="font-serif italic text-2xl text-brand-olive/30 shrink-0 leading-none">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <p className="text-slate-700 leading-relaxed">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
              
              <div className="p-8 bg-brand-cream/50 border-t border-slate-100 flex justify-center">
                <button 
                  onClick={() => setSelectedRecipe(null)}
                  className="btn-olive"
                >
                  Close Recipe
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

