# WhiteRoom

> O portfólio da software house WhiteRoom feito como uma galeria de arte 3D: o site é um quarto branco, cada projeto é uma **Obra** guardada numa **Vitrine** com um **mini-mundo low-poly**, e entrar numa Obra transforma o próprio quarto.

**[Ver o site ao vivo](https://gustavo-mazur.github.io/WhiteRoom/)** · [Glossário](GLOSSARY.md) · [Decisões (ADRs)](docs/adr/) · [Guia low-poly](docs/guia-low-poly.md)

<!-- Badges: o repositório ainda não tem CI, release nem LICENSE, então não há badge verificável a exibir. Ver NOTAS. -->

<p align="center">
  <img src="docs/gauntlet/navbar/critica-celular-a/12-desk-1440x900-geral-aberto.png" alt="O Quarto da WhiteRoom em 1440x900: sala branca com porta de contato e quatro vitrines de vidro (TraceFarm em destaque, com um mini-mundo colorido, mais PDE Solver Studio, SETAC² 2026 e Clipes), nomes das obras na parede e navbar com OBRAS e CONTATO" width="100%">
</p>

<table>
  <tr>
    <td width="68%">
      <img src="docs/gauntlet/navbar/critica-celular-a/13-desk-1440x900-obra-aberto.png" alt="Câmera aproximada na vitrine da TraceFarm: mini-mundo low-poly de uma fazenda com árvore, colmeias, casa, escada e lago, com o Passaporte de origem flutuando acima do vidro e a lista de obras no canto inferior direito" width="100%">
    </td>
    <td width="32%">
      <img src="docs/gauntlet/navbar/critica-celular-a/02-mob-390x844-geral-folha.png" alt="Versão para celular em 390x844: a Folha de Galeria aberta sobre o quarto, listando as 4 obras (TraceFarm, Clipes, PDE Solver Studio, SETAC² 2026) com botões CONTATO e VERSÃO SIMPLES" width="100%">
    </td>
  </tr>
  <tr>
    <td align="center"><sub>Dentro da Obra: câmera aproxima da Vitrine da TraceFarm</sub></td>
    <td align="center"><sub>Celular: Folha de Galeria</sub></td>
  </tr>
</table>

<sub>As capturas vêm da rodada de crítica da navbar (`docs/gauntlet/navbar/critica-celular-a/`), gerada pelas próprias ferramentas de validação do projeto.</sub>

---

## Contexto e problema

- **O problema:** o portfólio de uma software house costuma ser uma lista de cards com "cases". Isso afirma capacidade, mas não a demonstra. O público aqui é quem pode contratar a WhiteRoom, e a ação final é falar com ela ([decisões da galeria](docs/decisoes-galeria.md)).
- **A solução:** o site é a própria prova de capacidade técnica e artística. A home é um quarto branco (o interior da logo, ampliado) e cada projeto é uma Obra exposta nele. O visitante olha em volta, aproxima a câmera de uma Vitrine e entra: o quarto se transforma na linguagem daquela Obra, sem trocar de página no meio do caminho.
- **O resultado hoje:** o Quarto, a chegada animada (splash), a navegação por gestos e pela navbar e a Vitrine da TraceFarm com mini-mundo completo estão na `main`, publicados em [gustavo-mazur.github.io/WhiteRoom](https://gustavo-mazur.github.io/WhiteRoom/). As outras três Vitrines existem como estudo em cinza (ver [Limitações](#limitações-conhecidas-e-próximos-passos)).

### Vocabulário do projeto

O projeto tem um [glossário](GLOSSARY.md) próprio, que também orienta o código e os nomes de arquivos.

| Termo | O que é |
|---|---|
| **Quarto** | O espaço branco único que é a home e onde as Obras ficam expostas. É o interior da logo |
| **Obra** | Um projeto feito pela WhiteRoom, exposto no Quarto |
| **Vitrine** | A base e o vidro que guardam uma Obra |
| **Mini-mundo** | O mundo em miniatura, em low-poly, que vive dentro de uma Vitrine |
| **Passagem** | A transformação do Quarto quando o visitante entra numa Obra |
| **Exposição** | O Quarto já transformado na linguagem da Obra, apresentando o projeto |

### Obras do lançamento

| Obra | Observação (conforme as [decisões](docs/decisoes-galeria.md)) |
|---|---|
| **TraceFarm** | Marca, paleta, fontes, stack, site público e conceito do passaporte de origem. Nenhum código, tela interna ou dado real, e o lote exibido é fictício e rotulado como tal |
| **Clipes** | Gerador open source de cortes de lives: [github.com/gustavo-mazur/clipes](https://github.com/gustavo-mazur/clipes) |
| **PDE Solver Studio** | Obra de um colega de time, com autorização |
| **SETAC² 2026** | Declarada como homenagem, com um desktop retrô próprio, sem logo nem personagem de terceiros |

## Como funciona

```mermaid
flowchart TB
    subgraph build["Build (Astro, páginas estáticas)"]
        P["Páginas reais<br/>/ · /obras/[slug]/ · /contato/ · 404"]
        D["src/data/obras.ts<br/>obras e vitrines"]
        G["Plugin Vite próprio<br/>minifica GLSL"]
    end
    subgraph nav["Navegador"]
        R["Roteador próprio<br/>(Navigation API) troca só o main"]
        C["Um canvas WebGL vivo<br/>Three.js (WebGLRenderer)"]
        H["HTML + Tailwind<br/>texto, navbar, Folha de Galeria"]
        C --- Q["Quarto: câmera, luz, linhas,<br/>navegação por gestos e teclado"]
        C --- V["Vitrines e mini-mundos<br/>geometria por código, com semente"]
        C --- S["Splash e chegada"]
    end
    P --> R
    D --> P
    R -->|"mesmo canvas entre as rotas"| C
    R --> H
    subgraph qa["Validação (fora do build)"]
        L["tools/low-poly<br/>gate de qualidade das peças"]
        W["tools/gauntlet<br/>rodadas Playwright, capturas e orçamentos"]
    end
    V -.-> L
    nav -.-> W
```

O código do site fica em `src/scripts/`, dividido por responsabilidade: `quarto/` (cena, câmera, linhas, navegação e vitrines, incluindo os mini-mundos), `splash/`, `rotas/` (roteador próprio), `palco/` (o canvas e a qualidade adaptativa), `interface/` (navbar e Folha de Galeria) e `tracefarm-produto/`. São cerca de 33 mil linhas de TypeScript em `src/`.

## Decisões técnicas e trade-offs

| Decisão | Escolha | Alternativa descartada | Por quê, e o que custa |
|---|---|---|---|
| Troca de página | Páginas estáticas do Astro com **roteador próprio** sobre a Navigation API, trocando só o `<main>` | `ClientRouter` do Astro | O `ClientRouter` move o canvas entre `<body>`s e engasgou mais nas medições (33–67 ms contra 8–17 ms no pior quadro, em CPU 4× mais lenta). Custo: o roteador é código nosso para manter e, sem Navigation API, o link vira carga normal ([ADR-0004](docs/adr/0004-roteador-proprio-em-vez-do-clientrouter.md)) |
| Onde mora o texto | **HTML por cima de um canvas vivo**, com URL própria por Obra | Tudo em 3D, ou página comum depois da transição | Texto legível, acessível, indexável e fácil de enviar a um cliente, sem perder a sensação de "mesmo espaço". Custo: sincronizar rotas, rolagem e cena ([ADR-0003](docs/adr/0003-um-canvas-vivo-com-texto-em-html-e-url-por-obra.md)) |
| Framework 3D | Three.js direto (`WebGLRenderer`) sobre Astro | React Three Fiber, Threlte, WebGPU | Numa cena mínima medida na pesquisa: 132 kB gzip (Astro + Three) contra 309 kB (Next + R3F + Three). Custo: ciclo de vida da cena é manual ([pesquisa da stack](docs/pesquisa-stack-galeria.md)) |
| Origem dos assets | **Código por padrão** (Three.js e SVG), Blender só como exceção | Modelar tudo no Blender | Revisão por diff, geração determinística com semente e conferência por captura. Custo: peças ricas dão mais trabalho de modelagem ([ADR-0002](docs/adr/0002-codigo-por-padrao-blender-como-excecao.md)) |
| Qualidade low-poly | **Gate automático** com limites numéricos por família de peça (chanfro, degraus de cor em OKLCH, tamanho mínimo de faceta, determinismo) | Aprovação só no olho | Barra erros de modelagem de forma reproduzível. Limite declarado no guia: o gate não promete que "nada falso escapa", e o julgamento estético continua humano ([guia low-poly](docs/guia-low-poly.md)) |
| Desempenho no celular | Orçamentos por gate (bytes, chamadas de desenho, triângulos) e **qualidade adaptativa** da resolução e da sombra (`palco/qualidade.ts`) | Baixar a qualidade padrão para todos | Nas medições em Android, pixels e sombra pesam mais que triângulos e chamadas; adaptar a resolução em movimento e assentar um quadro em resolução cheia quando parado preserva nitidez sem custar fps. Custo: mais estados de render para testar ([medições em celular real](docs/gauntlet/celulares/resultados.md)) |

## Resultados medidos

| O quê | Resultado | Fonte |
|---|---|---|
| iPhone 13 (Chrome no iOS), chegada padrão | Montagem a 59,9 fps | [`celulares/resultados.md`](docs/gauntlet/celulares/resultados.md), 25/11/2026 |
| Redmi Note 9S (Android intermediário), mesma chegada | Montagem a 58,7 fps; descida a 32,2 fps (meta do projeto: ao menos 30 fps) | idem |
| Rotas no iPhone 13 | 20 de 20 idas e voltas no mesmo contexto WebGL, sem perda de contexto | idem |
| JS do Quarto base contra o teto do gate | 282.891 B medidos, teto de 292.149 B | [`integra/parte-7.md`](docs/gauntlet/integra/parte-7.md) |
| Vitrine da TraceFarm | 21 chamadas de desenho reais, abaixo do teto proposto de 25 | [guia low-poly](docs/guia-low-poly.md) |

As medições de celular são de 25/11/2026, anteriores à navbar nova e ao fechamento da Fase 4. Servem como ordem de grandeza.

## Como rodar localmente

Pré-requisito: Node.js 22.23.4 ou superior (campo `engines` do `package.json`).

```bash
git clone https://github.com/gustavo-mazur/WhiteRoom.git
cd WhiteRoom
npm install
npm run dev        # http://localhost:4321
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento do Astro |
| `npm run check` | Checagem de tipos e do Astro (`astro check`) |
| `npm run build` | `astro check` + build estático em `dist/` |
| `npm run preview` | Serve o build de produção localmente |

Não há variáveis de ambiente obrigatórias. O site publicado usa o prefixo `/WhiteRoom/` (GitHub Pages), e o `astro.config.mjs` do repositório não define `base`. O processo de publicação no branch `gh-pages` não está versionado no repositório.

## Testes e qualidade

```bash
# Suíte do gate low-poly (Node test runner, sem navegador)
git fetch origin '+refs/heads/*:refs/remotes/origin/*'   # veja a nota abaixo
node --test tools/low-poly/test/*.test.mjs
```

- **Gate low-poly:** 126 testes em 21 arquivos, todos passando num clone com todos os branches. Parte deles reconstrói peças antigas com `git show <commit>` para provar que versões reprovadas continuam reprovando, e esses commits vivem nos branches `GUSTAVOHOOO/galeria-*`. Num clone só da `main`, 9 dos 126 falham por falta desses commits.
- **Tipos:** `npm run check` roda sobre 182 arquivos sem erros nem avisos (11 hints).
- **Rodadas de validação visual (`tools/gauntlet/`):** scripts Playwright com `pixelmatch` que abrem o build, tiram capturas, medem quadros, bytes e chamadas de desenho e rodam sabotagens para provar que os gates reprovam o que devem. Os relatórios e capturas de cada rodada ficam em `docs/gauntlet/`. Instale com `cd tools/gauntlet && npm install`. Alguns scripts ainda assumem caminhos da máquina do autor e precisam de ajuste para rodar em outro ambiente.
- **CI:** ainda não há workflow do GitHub Actions. A verificação roda localmente e por agentes revisores, com aprovação visual do dono antes de cada merge ([plano da galeria](docs/plano-galeria.md)).

## Limitações conhecidas e próximos passos

- **Só a TraceFarm tem mini-mundo completo.** PDE Solver Studio, SETAC² 2026 e Clipes aparecem como estudos em cinza (Fase 5 do [plano](docs/plano-galeria.md)).
- **Página da Exposição da TraceFarm e a transição da Vitrine para ela foram reprovadas na revisão** e estão marcadas para refazer ([handoff](docs/handoff-galeria.md)).
- **"Versão simples"** (HTML sem WebGL, para quem não tem WebGL ou prefere movimento reduzido) está aprovada, mas a implementação completa ainda está pendente.
- **Inglês:** a decisão prevê `/en/`, mas hoje só existe a versão em português.
- **Android intermediário no limite:** a descida no Redmi Note 9S ficou em 32,2 fps contra a meta de 30 fps. O relatório de medições propõe a qualidade adaptativa (já presente em `src/scripts/palco/qualidade.ts`) como obrigatória antes do lançamento, e a home com as quatro Vitrines precisa ser medida de novo nesse aparelho.
- **Safari no iOS** não foi validado de forma explícita (os testes foram no Chrome do iOS).
- **Deploy sem pipeline versionado** e sem domínio próprio por enquanto.
- **Em andamento:** melhorias de arquitetura (branch `galeria-arquitetura`), tipografia e acabamento.

## Estrutura do repositório

| Caminho | Conteúdo |
|---|---|
| `src/pages/` | Páginas reais do Astro: home, `obras/[slug]`, contato e 404 |
| `src/scripts/` | Cena 3D, roteador, splash, interface e mini-mundos |
| `src/data/obras.ts` | Lista de Obras publicadas, gerada a partir das medidas das Vitrines |
| `tools/low-poly/` | Gate de qualidade das peças low-poly e seus testes |
| `tools/gauntlet/` | Rodadas de validação visual e de desempenho |
| `docs/` | Decisões da galeria, ADRs, pesquisas, guia low-poly e evidências das rodadas |

## Licença e autor

Este repositório ainda não define uma licença. Enquanto isso, valem os direitos autorais padrão.

Criado por **Gustavo Romagnoli Mazur**, estudante de Ciência da Computação na UTFPR (Santa Helena), dev full-stack e cofundador da TraceFarm. [GitHub](https://github.com/gustavo-mazur)
