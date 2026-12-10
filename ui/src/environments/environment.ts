// Produção (padrão do `ng build`): as chamadas à API usam o caminho /api do
// próprio site, que o Vercel encaminha para a API no Render (vercel.json).
export const environment = {
  production: true,
  apiUrl: '/api'
};
