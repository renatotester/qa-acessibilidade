# Testes de acessibilidade · WCAG 2.2 AA · Playwright + axe-core

[![Acessibilidade](https://github.com/renatotester/qa-acessibilidade/actions/workflows/a11y.yml/badge.svg)](https://github.com/renatotester/qa-acessibilidade/actions/workflows/a11y.yml)

> **Portfólio QA · Projeto 3 de 5** · [ver todos](https://github.com/renatotester)
>
> **Nome:** Auditoria de acessibilidade (WCAG 2.2)  
> **Função:** Garantir que pessoas com deficiência conseguem usar os apps: leitor de tela, teclado, contraste e tela de celular.  
> **Habilidades:** axe-core · WCAG 2.2 AA · navegação por teclado · árvore de acessibilidade · painel de resultados · CI

Testes automatizados de acessibilidade nos meus apps publicados e no site de demonstração do W3C.

**[▶ Abrir o painel de acessibilidade](https://renatotester.github.io/qa-acessibilidade/)**: resultados atualizados a cada execução, com gráfico antes × depois e o relatório completo do Playwright.

## O que este projeto mostra

- **Auditoria automática com axe-core** nas regras da WCAG 2.2 AA, com o resultado de cada página anexado ao relatório
- **Antes × depois:** no site de exemplo do W3C, que existe em versão com erros de propósito e versão corrigida, os testes acham **90 problemas** na primeira e **4** na segunda (96% a menos)
- **Testes além do axe**, para o que a ferramenta automática não pega:
  - cadastro completo no FinaMoney **só com teclado**
  - **foco visível** em todo elemento alcançado com Tab
  - **erro anunciado** ao leitor de tela (`role="alert"`)
  - **árvore de acessibilidade** conferida com `toMatchAriaSnapshot`: é o que um leitor de tela "enxerga"
  - **reflow em 320 px**: sem rolagem lateral no celular
- **Bugs reais encontrados e corrigidos nos meus apps:**

| App | Problema | WCAG | Correção |
|---|---|---|---|
| VoiceBridge | 3 textos com contraste 4,3:1 e 3,1:1 (mínimo 4,5:1) | 1.4.3 | [291f62b](https://github.com/renatotester/VoiceBridge-Access/commit/291f62b) |
| VoiceBridge | formulário passava da tela em 320 px | 1.4.10 | [23588e8](https://github.com/renatotester/VoiceBridge-Access/commit/23588e8) |
| API de Pedidos | tabelas criavam rolagem lateral em 320 px | 1.4.10 | [93dcb84](https://github.com/renatotester/Desafio_jitterbit/commit/93dcb84) |

- **Painel próprio** (`scripts/gerar-painel.js`) gerado a partir dos resultados JSON e publicado pelo CI toda segunda-feira e a cada push

## Documentação

- [Plano de teste](docs/PLANO-DE-TESTE.md): cada critério WCAG coberto e como é testado, e os limites da automação

## Estrutura

```
support/a11y.js        auditoria axe (WCAG 2.2 AA) e gravação dos resultados
support/paginas.js     páginas auditadas
tests/                 meus apps, W3C antes × depois, teclado, estrutura e reflow
scripts/               gerador do painel
```

## Como rodar

```bash
npm install
npx playwright install chromium
npm test            # roda os testes
npm run relatorio   # gera o painel em site/index.html
```
