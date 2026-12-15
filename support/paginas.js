// Páginas auditadas. "meus apps" devem ter ZERO violações; as do W3C servem de comparação.
const MEUS_APPS = [
  { nome: 'FinaMoney', url: 'https://renatotester.github.io/finamoney/' },
  { nome: 'API de Pedidos (demo)', url: 'https://renatotester.github.io/Desafio_jitterbit/' },
  { nome: 'VoiceBridge', url: 'https://renatotester.github.io/VoiceBridge-Access/' },
  { nome: 'Teste seu site', url: 'https://renatotester.github.io/autoqa-playwright/' },
];

// W3C "Before and After Demonstration": o mesmo site, antes e depois de corrigido.
// https://www.w3.org/WAI/demos/bad/
const W3C = 'https://www.w3.org/WAI/demos/bad';
const ANTES_DEPOIS = [
  { nome: 'Home', antes: `${W3C}/before/home.html`, depois: `${W3C}/after/home.html` },
  { nome: 'Pesquisa', antes: `${W3C}/before/survey.html`, depois: `${W3C}/after/survey.html` },
];

module.exports = { MEUS_APPS, ANTES_DEPOIS };
