import { Recipe, ShoppingItem } from "../types";

/**
 * Generates a PDF print view for a specific recipe
 */
export const generateRecipePDF = (recipe: Recipe) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${recipe.title} - VITA A.I.</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1f2937; line-height: 1.5; padding: 40px; max-width: 800px; mx-auto; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #22c55e; padding-bottom: 20px; margin-bottom: 30px; }
        .brand { font-size: 24px; font-weight: bold; color: #166534; }
        .brand span { color: #22c55e; }
        h1 { font-size: 32px; margin: 0 0 10px 0; color: #111827; }
        .meta { color: #6b7280; margin-bottom: 20px; font-style: italic; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 12px; }
        .stat { text-align: center; }
        .stat-val { display: block; font-size: 20px; font-weight: bold; color: #1f2937; }
        .stat-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; }
        .section-title { font-size: 18px; font-weight: bold; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; color: #166534; }
        ul, ol { padding-left: 20px; }
        li { margin-bottom: 8px; }
        .tip { background-color: #f0fdf4; border-left: 4px solid #22c55e; padding: 15px; margin-top: 30px; border-radius: 4px; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 20px; }
        .image-container { width: 100%; height: 300px; overflow: hidden; border-radius: 12px; margin-bottom: 30px; }
        img { width: 100%; height: 100%; object-fit: cover; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">VITA<span>.AI</span></div>
        <div>Receta Personalizada</div>
      </div>

      <h1>${recipe.title}</h1>
      <p class="meta">${recipe.description} • ${recipe.prepTimeMinutes} min preparación</p>

      ${recipe.imageUrl ? `
      <div class="image-container">
        <img src="${recipe.imageUrl}" alt="${recipe.title}" />
      </div>` : ''}

      <div class="stats-grid">
        <div class="stat">
          <span class="stat-val">${recipe.macros.calories}</span>
          <span class="stat-label">Calorías</span>
        </div>
        <div class="stat">
          <span class="stat-val">${recipe.macros.protein}g</span>
          <span class="stat-label">Proteína</span>
        </div>
        <div class="stat">
          <span class="stat-val">${recipe.macros.carbs}g</span>
          <span class="stat-label">Carbs</span>
        </div>
        <div class="stat">
          <span class="stat-val">${recipe.macros.fats}g</span>
          <span class="stat-label">Grasas</span>
        </div>
      </div>

      <div style="display: flex; gap: 40px;">
        <div style="flex: 1;">
          <div class="section-title">Ingredientes</div>
          <ul>
            ${recipe.ingredients?.map(ing => `<li><strong>${ing.name}</strong>: ${ing.amount}</li>`).join('')}
          </ul>
        </div>
        
        <div style="flex: 1;">
          <div class="section-title">Instrucciones</div>
          <ol>
            ${recipe.instructions?.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>
      </div>

      ${recipe.nutritionTip ? `
      <div class="tip">
        <strong>Expert Tip:</strong> ${recipe.nutritionTip}
      </div>` : ''}

      <div class="footer">
        Generado por VITA A.I. - Tu asistente de nutrición personal
      </div>

      <script>
        window.onload = () => { window.print(); }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(content);
  printWindow.document.close();
};

/**
 * Generates a PDF print view for the shopping list
 */
export const generateShoppingListPDF = (items: ShoppingItem[]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const date = new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Lista de Compras - VITA A.I.</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1f2937; line-height: 1.5; padding: 40px; max-width: 800px; mx-auto; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #22c55e; padding-bottom: 20px; margin-bottom: 30px; }
        .brand { font-size: 24px; font-weight: bold; color: #166534; }
        .brand span { color: #22c55e; }
        h1 { font-size: 28px; margin: 0 0 5px 0; color: #111827; }
        .date { color: #6b7280; margin-bottom: 30px; }
        .list { list-style: none; padding: 0; }
        .item { display: flex; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #f3f4f6; }
        .checkbox { width: 18px; height: 18px; border: 2px solid #d1d5db; margin-right: 15px; margin-top: 3px; border-radius: 4px; }
        .content { flex: 1; }
        .name { font-weight: bold; font-size: 16px; display: block; }
        .details { font-size: 14px; color: #6b7280; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #9ca3af; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">VITA<span>.AI</span></div>
        <div>Lista de Supermercado</div>
      </div>

      <h1>Mi Lista de Compras</h1>
      <p class="date">Generada el ${date}</p>

      <ul class="list">
        ${items.map(item => `
          <li class="item">
            <div class="checkbox"></div>
            <div class="content">
              <span class="name">${item.name}</span>
              <span class="details">${item.amount} ${item.recipeTitle ? `(para ${item.recipeTitle})` : ''}</span>
            </div>
          </li>
        `).join('')}
      </ul>

      <div class="footer">
        Generado por VITA A.I. - Tu asistente de nutrición personal
      </div>

      <script>
        window.onload = () => { window.print(); }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(content);
  printWindow.document.close();
};