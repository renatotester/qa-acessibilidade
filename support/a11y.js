// Auditoria com axe-core nas regras da WCAG 2.2 nível AA.
// Cada resultado vai para o relatório do Playwright (anexo JSON) e para a pasta
// "resultados/", que o script scripts/gerar-painel.js transforma no painel visual.
const fs = require('fs');
const path = require('path');
const { AxeBuilder } = require('@axe-core/playwright');

const TAGS_WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PESO = { critical: 4, serious: 3, moderate: 2, minor: 1 };
const PASTA = path.join(__dirname, '..', 'resultados');

async function auditar(page, testInfo, { nome, grupo }) {
  const r = await new AxeBuilder({ page }).withTags(TAGS_WCAG).analyze();

  const violacoes = r.violations
    .map((v) => ({
      regra: v.id,
      impacto: v.impact,
      descricao: v.help,
      ajuda: v.helpUrl,
      wcag: v.tags.filter((t) => /^wcag\d{3,}$/.test(t)).map((t) => t.slice(4).split('').join('.')),
      elementos: v.nodes.length,
      exemplos: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
    }))
    .sort((a, b) => PESO[b.impacto] - PESO[a.impacto] || b.elementos - a.elementos);

  const resumo = {
    nome, grupo, url: page.url(), data: new Date().toISOString(),
    regrasAprovadas: r.passes.length,
    total: violacoes.reduce((s, v) => s + v.elementos, 0),
    porImpacto: Object.fromEntries(Object.keys(PESO).map((k) => [k, violacoes.filter((v) => v.impacto === k).reduce((s, v) => s + v.elementos, 0)])),
    violacoes,
  };

  fs.mkdirSync(PASTA, { recursive: true });
  const arquivo = `${grupo}-${nome}`.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-');
  fs.writeFileSync(path.join(PASTA, `${arquivo}.json`), JSON.stringify(resumo, null, 2));
  await testInfo.attach('axe-resultado.json', { body: JSON.stringify(resumo, null, 2), contentType: 'application/json' });
  return resumo;
}

// Texto legível para a mensagem de erro quando o teste falha.
const listar = (violacoes) => violacoes.map((v) => `[${v.impacto}] ${v.regra}: ${v.descricao} (${v.elementos}x) ${v.exemplos.join(', ')}`).join('\n');

module.exports = { auditar, listar };
