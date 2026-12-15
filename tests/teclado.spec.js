// WCAG 2.1.1 (Teclado), 2.4.3 (Ordem do foco), 2.4.7 (Foco visível), 3.3.1 (Identificação de erro)
const { test, expect } = require('@playwright/test');

const URL = 'https://renatotester.github.io/finamoney/';

test.describe('FinaMoney só com teclado', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  /** Aperta Tab até o foco chegar no elemento (ou desiste). */
  async function tabAte(page, seletor, max = 25) {
    for (let i = 0; i < max; i++) {
      if (await page.locator(seletor).evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`o foco nunca chegou em ${seletor} usando Tab`);
  }

  test('cadastrar um lançamento sem usar o mouse', async ({ page }) => {
    const itens = page.locator('#lista > li');
    const antes = await itens.count();

    await tabAte(page, '#descricao');
    await page.keyboard.type('Farmácia');
    await page.keyboard.press('Tab');
    await expect(page.locator('#valor')).toBeFocused();
    await page.keyboard.type('42.90');
    await tabAte(page, '#salvar');
    await page.keyboard.press('Enter');

    await expect(itens).toHaveCount(antes + 1);
    await expect(page.locator('#lista')).toContainText('Farmácia');
    await expect(page.locator('#descricao'), 'o foco volta para o início do formulário').toBeFocused();
  });

  test('todo elemento que recebe foco mostra o contorno de foco', async ({ page }) => {
    const semContorno = [];
    const vistos = new Set();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const alvo = el.matches('input[type=radio]') ? el.closest('label') : el;
        const s = getComputedStyle(alvo);
        const visivel = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
        return { id: el.id || el.name || el.textContent.trim().slice(0, 20) || el.tagName, visivel };
      });
      if (!info || vistos.has(info.id)) continue;
      vistos.add(info.id);
      if (!info.visivel) semContorno.push(info.id);
    }
    expect(vistos.size, 'elementos alcançados com Tab').toBeGreaterThan(8);
    expect(semContorno, 'elementos sem foco visível').toEqual([]);
  });

  test('erro de formulário é anunciado ao leitor de tela', async ({ page }) => {
    await tabAte(page, '#salvar');
    await page.keyboard.press('Enter');
    const alerta = page.getByRole('alert');
    await expect(alerta).not.toBeEmpty();
    await expect(alerta).toContainText(/descrição/i);
  });
});
