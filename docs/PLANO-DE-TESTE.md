# Plano de teste: acessibilidade

## Objetivo
Garantir que os meus apps publicados atendam à **WCAG 2.2 nível AA** e mostrar, com o site de demonstração do W3C, que a automação detecta problemas reais.

## O que é verificado e como

| Critério WCAG | O que significa | Como é testado |
|---|---|---|
| 1.1.1 Conteúdo não textual | imagens com texto alternativo | axe-core (`image-alt`) |
| 1.3.1 Informações e relações | títulos, regiões, rótulos ligados aos campos | axe-core e snapshot da árvore de acessibilidade (`toMatchAriaSnapshot`) |
| 1.4.3 Contraste mínimo | texto com contraste de pelo menos 4,5:1 | axe-core (`color-contrast`) |
| 1.4.10 Reflow | sem rolagem horizontal numa tela de 320 px | teste próprio: `scrollWidth` × `clientWidth` |
| 2.1.1 Teclado | tudo funciona sem mouse | cadastro completo de um lançamento só com Tab e Enter |
| 2.4.3 Ordem do foco | o Tab segue a ordem visual | o foco passa pelos campos na ordem do formulário |
| 2.4.7 Foco visível | dá para ver onde está o foco | teste próprio: contorno (`outline`/`box-shadow`) em todo elemento focado |
| 3.1.1 Idioma da página | `lang` correto para o leitor de tela | atributo `lang="pt-BR"` |
| 3.3.1 Identificação de erro | erro anunciado ao leitor de tela | mensagem em `role="alert"` |
| 4.1.2 Nome, função, valor | controles com nome acessível | axe-core (`label`, `link-name`, `select-name`, `button-name`) |

## Limites da automação
Ferramentas automáticas encontram em torno de um terço dos problemas de acessibilidade. Os testes de teclado, reflow e árvore de acessibilidade cobrem parte do restante. Ainda é preciso verificar manualmente com leitor de tela (NVDA no Windows, VoiceOver no celular) se os textos fazem sentido.

## Critério de saída
Meus apps: zero violações WCAG 2.2 AA no axe e todos os testes de teclado e estrutura passando.
