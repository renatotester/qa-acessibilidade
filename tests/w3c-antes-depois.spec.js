// O axe detecta os problemas que o W3C colocou de propósito no site "antes",
// e confirma que a versão "depois" corrigiu os graves.
const { test, expect } = require('@playwright/test');
const { auditar, listar } = require('../support/a11y');
const { ANTES_DEPOIS } = require('../support/paginas');

for (const p of ANTES_DEPOIS) {
  test.describe(`W3C · ${p.nome}`, () => {
    test(`antes: problemas conhecidos são detectados`, async ({ page }, testInfo) => {
      await page.goto(p.antes);
      const r = await auditar(page, testInfo, { nome: `${p.nome} antes`, grupo: 'w3c' });
      const regras = r.violacoes.map((v) => v.regra);
      // problemas que o próprio W3C documenta nessa demonstração
      expect(regras).toEqual(expect.arrayContaining(['image-alt', 'html-has-lang', 'link-name']));
      expect(r.porImpacto.critical).toBeGreaterThan(0);
    });

    test(`depois: nenhum problema crítico`, async ({ page }, testInfo) => {
      await page.goto(p.depois);
      const r = await auditar(page, testInfo, { nome: `${p.nome} depois`, grupo: 'w3c' });
      const criticos = r.violacoes.filter((v) => v.impacto === 'critical');
      expect(criticos, listar(criticos)).toEqual([]);
    });
  });
}
