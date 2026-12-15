const { test, expect } = require('@playwright/test');
const { auditar, listar } = require('../support/a11y');
const { MEUS_APPS } = require('../support/paginas');

test.describe('Meus apps: WCAG 2.2 AA sem violações', () => {
  for (const app of MEUS_APPS) {
    test(`A11Y ${app.nome}`, async ({ page }, testInfo) => {
      await page.goto(app.url, { waitUntil: 'load' });
      const r = await auditar(page, testInfo, { nome: app.nome, grupo: 'apps' });
      expect(r.violacoes, listar(r.violacoes)).toEqual([]);
    });
  }
});
