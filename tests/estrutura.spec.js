// O que um leitor de tela "enxerga": títulos, regiões e nomes acessíveis.
const { test, expect } = require('@playwright/test');
const { MEUS_APPS } = require('../support/paginas');

test.describe('Estrutura para leitores de tela', () => {
  test('FinaMoney: árvore de acessibilidade tem as seções esperadas', async ({ page }) => {
    await page.goto('https://renatotester.github.io/finamoney/');
    await expect(page.locator('body')).toMatchAriaSnapshot(`
      - banner:
        - heading "FinaMoney" [level=1]
      - main:
        - region "Resumo do mês"
        - region "Novo lançamento":
          - heading "Novo lançamento" [level=2]
          - group "Tipo":
            - radio "Despesa" [checked]
            - radio "Receita"
          - textbox "Descrição"
          - spinbutton "Valor (R$)"
          - combobox "Categoria"
          - button "Adicionar"
        - region "Lançamentos do mês"
      - contentinfo
    `);
  });

  for (const app of MEUS_APPS) {
    test(`${app.nome}: idioma, título e um único h1`, async ({ page }) => {
      await page.goto(app.url);
      await expect(page.locator('html')).toHaveAttribute('lang', /^pt/);
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test(`${app.nome}: sem rolagem horizontal em 320 px (WCAG 1.4.10)`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(app.url);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sobra, 'pixels de rolagem horizontal').toBeLessThanOrEqual(0);
    });
  }
});
