// Gera site/index.html: painel visual com os resultados de resultados/*.json.
// O relatório completo do Playwright fica em site/playwright/.
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const PASTA = path.join(RAIZ, 'resultados');
const SAIDA = path.join(RAIZ, 'site');
const { ANTES_DEPOIS, MEUS_APPS } = require('../support/paginas');

const ler = (nome) => {
  const f = path.join(PASTA, `${nome}.json`.toLowerCase().normalize('NFD').replace(/[^a-z0-9.]+/g, '-'));
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IMPACTO = { critical: 'Crítico', serious: 'Grave', moderate: 'Moderado', minor: 'Leve' };

// ---- dados
const pares = ANTES_DEPOIS.map((p) => ({ nome: p.nome, antes: ler(`w3c-${p.nome} antes`), depois: ler(`w3c-${p.nome} depois`) }))
  .filter((p) => p.antes && p.depois);
const apps = MEUS_APPS.map((a) => ({ ...a, r: ler(`apps-${a.nome}`) })).filter((a) => a.r);

// ---- gráfico de barras horizontais agrupadas (antes × depois), um eixo, rótulos diretos
const COR = { antes: '#f47230', depois: '#257de0' };
const max = Math.max(1, ...pares.flatMap((p) => [p.antes.total, p.depois.total]));
const L = 110, W = 820, BAR = 22, GAP = 2, GRUPO = 2 * BAR + GAP + 26;
const escala = (v) => (v / max) * (W - L - 50);
const barras = pares.map((p, i) => {
  const y = 10 + i * GRUPO;
  const barra = (k, dy) => {
    const v = p[k].total, w = Math.max(escala(v), 2);
    return `<g class="marca"><title>${esc(p.nome)} · ${k}: ${v} problemas</title>
      <rect x="${L}" y="${y + dy}" width="${w}" height="${BAR}" rx="4" fill="${COR[k]}"/>
      <text x="${L + w + 6}" y="${y + dy + BAR / 2 + 4}" class="valor">${v}</text></g>`;
  };
  return `<text x="${L - 10}" y="${y + BAR + 4}" text-anchor="end" class="rotulo">${esc(p.nome)}</text>${barra('antes', 0)}${barra('depois', BAR + GAP)}`;
}).join('');
const altura = 10 + pares.length * GRUPO;
const totalAntes = pares.reduce((s, p) => s + p.antes.total, 0);
const totalDepois = pares.reduce((s, p) => s + p.depois.total, 0);
const reducao = totalAntes ? Math.round((1 - totalDepois / totalAntes) * 100) : 0;

const linhasRegras = pares.flatMap((p) => [['antes', p.antes], ['depois', p.depois]].flatMap(([k, r]) => r.violacoes.map((v) =>
  `<tr><td>${esc(p.nome)} · ${k}</td><td><span class="imp ${v.impacto}">${IMPACTO[v.impacto]}</span></td><td><a href="${esc(v.ajuda)}">${esc(v.regra)}</a><br><small>${esc(v.descricao)}</small></td><td>${v.wcag.map(esc).join(', ') || '—'}</td><td class="num">${v.elementos}</td></tr>`))).join('');

const cartoesApps = apps.map((a) => {
  const ok = a.r.total === 0;
  return `<li class="app ${ok ? 'ok' : 'falha'}"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"/>${ok ? '<path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M12 6v8M12 17.5v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'}</svg>
    <div><a href="${esc(a.url)}"><strong>${esc(a.nome)}</strong></a>
    <span>${ok ? 'Nenhuma violação WCAG 2.2 AA' : `${a.r.total} problema(s)`} · ${a.r.regrasAprovadas} regras aprovadas</span></div></li>`;
}).join('');

const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Painel de acessibilidade · WCAG 2.2 AA</title>
<meta name="description" content="Resultados de testes automatizados de acessibilidade com Playwright e axe-core.">
<style>
:root{--fundo:#f7f8fa;--card:#fff;--texto:#1d2330;--suave:#5a6375;--borda:#dde1e8}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--fundo);color:var(--texto);line-height:1.5}
header,main,footer{max-width:960px;margin:0 auto;padding:1.5rem}header h1{margin:.2rem 0;font-size:1.8rem}header p{margin:0;color:var(--suave)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:1rem;margin:1rem 0}
.kpi,.painel{background:var(--card);border:1px solid var(--borda);border-radius:12px;padding:1rem 1.25rem}
.kpi b{display:block;font-size:2rem}.kpi span{color:var(--suave)}
.painel{margin:1rem 0}h2{font-size:1.15rem;margin:.2rem 0 .8rem}
svg{width:100%;height:auto;display:block}.rotulo,.valor{font-size:13px;fill:var(--texto)}.valor{font-weight:600}
.marca:hover rect{stroke:var(--texto);stroke-width:2}
.legenda{display:flex;gap:1.2rem;list-style:none;padding:0;margin:0 0 .5rem;color:var(--suave);font-size:.9rem}
.legenda i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.4rem;vertical-align:-1px}
.apps{list-style:none;padding:0;margin:0;display:grid;gap:.6rem}
.app{display:flex;gap:.8rem;align-items:center;padding:.7rem;border:1px solid var(--borda);border-radius:10px}
.app span{display:block;color:var(--suave);font-size:.9rem}.app a{color:inherit}
.icone{width:2rem;height:2rem;flex:none}
.ok .icone circle{fill:#1a7f37}.falha .icone circle{fill:#b42318}
.casos{margin:0;padding-left:1.2rem}.casos li{margin:.4rem 0}
.tabela{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.9rem}th,td{text-align:left;padding:.5rem;border-bottom:1px solid var(--borda);vertical-align:top}
.num{text-align:right;font-variant-numeric:tabular-nums}small{color:var(--suave)}a{color:#0b5cad}
.imp{font-size:.8rem;padding:.1rem .45rem;border-radius:999px;border:1px solid;white-space:nowrap}
.critical{color:#8a1c12}.serious{color:#8a4b00}.moderate{color:#4a5468}.minor{color:#4a5468}
.botao{display:inline-block;margin-top:.8rem;padding:.55rem 1rem;border-radius:8px;background:#0b5cad;color:#fff;text-decoration:none}
footer{color:var(--suave);font-size:.9rem}
</style></head><body>
<header>
  <p>Testes automatizados · Playwright + axe-core</p>
  <h1>Painel de acessibilidade</h1>
  <p>Critérios WCAG 2.2 nível AA. Atualizado em ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.</p>
  <a class="botao" href="playwright/">Relatório completo dos testes</a>
</header>
<main>
  <section class="kpis" aria-label="Resumo">
    <div class="kpi"><b>${apps.filter((a) => a.r.total === 0).length}/${apps.length}</b><span>dos meus apps sem nenhuma violação</span></div>
    <div class="kpi"><b>${totalAntes} → ${totalDepois}</b><span>problemas no site do W3C, antes → depois</span></div>
    <div class="kpi"><b>${reducao}%</b><span>de redução após as correções</span></div>
  </section>

  <section class="painel" aria-labelledby="t-apps">
    <h2 id="t-apps">Meus apps</h2>
    <ul class="apps">${cartoesApps}</ul>
  </section>

  <section class="painel" aria-labelledby="t-casos">
    <h2 id="t-casos">Problemas que estes testes acharam nos meus apps, e já corrigi</h2>
    <ul class="casos">
      <li><b>VoiceBridge:</b> 3 textos com contraste baixo (4,3:1 e 3,1:1; o mínimo é 4,5:1). WCAG 1.4.3. <a href="https://github.com/renatotester/VoiceBridge-Access/commit/291f62b">Ver correção</a></li>
      <li><b>VoiceBridge:</b> o formulário passava da tela em celulares de 320 px. WCAG 1.4.10. <a href="https://github.com/renatotester/VoiceBridge-Access/commit/23588e8">Ver correção</a></li>
      <li><b>API de Pedidos:</b> tabelas e exemplos criavam rolagem lateral em 320 px. WCAG 1.4.10. <a href="https://github.com/renatotester/Desafio_jitterbit/commit/93dcb84">Ver correção</a></li>
    </ul>
  </section>

  <section class="painel" aria-labelledby="t-ad">
    <h2 id="t-ad">Antes e depois: demonstração do W3C</h2>
    <p><small>O W3C mantém um <a href="https://www.w3.org/WAI/demos/bad/">site de exemplo</a> em duas versões: com erros de acessibilidade de propósito e corrigido. Elementos com problema, por página:</small></p>
    <ul class="legenda"><li><i style="background:${COR.antes}"></i>Antes</li><li><i style="background:${COR.depois}"></i>Depois</li></ul>
    <svg viewBox="0 0 ${W} ${altura}" role="img" aria-labelledby="t-ad">${barras}</svg>
  </section>

  <section class="painel" aria-labelledby="t-regras">
    <h2 id="t-regras">Problemas encontrados no site do W3C</h2>
    <div class="tabela"><table>
      <thead><tr><th>Página</th><th>Impacto</th><th>Regra</th><th>WCAG</th><th class="num">Elementos</th></tr></thead>
      <tbody>${linhasRegras}</tbody>
    </table></div>
  </section>
</main>
<footer>Projeto <a href="https://github.com/renatotester/qa-acessibilidade">qa-acessibilidade</a> · Renato · QA</footer>
</body></html>`;

fs.mkdirSync(SAIDA, { recursive: true });
fs.writeFileSync(path.join(SAIDA, 'index.html'), html);
const rel = path.join(RAIZ, 'playwright-report');
if (fs.existsSync(rel)) fs.cpSync(rel, path.join(SAIDA, 'playwright'), { recursive: true });
console.log(`painel gerado em ${path.join(SAIDA, 'index.html')}`);
