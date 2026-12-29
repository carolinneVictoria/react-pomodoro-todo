# Pomi • Pet 3D para Pomodoro

Carol, extraia o ZIP e abra **index.html** para o app ou **demo.html** para o teste isolado no navegador. Dá para testar as animações sem instalar nada. O relógio, os alertas e a contagem de ciclos continuam sob controle do seu app.

## Versão 20

O carinho usa uma malha adaptada de [Cartoon Hand da Mint](https://mint.gg/free-3d-models/cartoon-hand), publicada sob CC0 1.0. A versão simplificada e curvada está em src/glove.js. O efeito sonoro original do livro está embutido em src/effects.js e acompanha o controle dos efeitos. Miniaturas de rosto com proporção fixa.

## Versão 19

A aba Estágios permanece aberta após a escolha. pet.pat() mostra uma luva e corações em 3D. O app começa sem música e mantém os efeitos independentes. Inclua a pasta music ao distribuir o app. A opção Acompanhar cenário toca Summer no Jardim e na Praia, Inverno no Quarto e na neve e Outono na Sala e no fundo neutro.

## Versão 18

O livro faz um puf ao aparecer e ao desaparecer, inclusive ao interromper a leitura. Foco, Personalizar e Estágios compartilham as mesmas dimensões. As opções se ajustam ao espaço do painel.

## Versão 17

Estágios ocupa o mesmo painel de Foco e Personalizar. O livro inclinado aparece com um pequeno efeito visual. Nos estágios com vaso, o livro acompanha o vaso e as mãos seguem a capa.

## Versão 16

Inverno é a cena 5. Use `pet.customize({scene: 5})`. Mantenha a pasta worlds junto de index.html. Para integrar apenas o personagem com inverno, inclua worlds/5-wide.webp junto ao pacote ou defina winterUrl.

## Versão 15

Mantenha a pasta worlds junto de index.html. O app escolhe entre dois arquivos WebP por cenário conforme a orientação. No componente isolado o fundo fica dentro do pet. Para expandi-lo, passe backdropHost como elemento dedicado e copie os estilos de #world do exemplo.

Use `pet.read()` para ler por 12 segundos e `pet.yawn()` para bocejar por 3,25 segundos. A rotina sorteia a ordem e os intervalos entre leitura e curiosidade. O Pomi boceja antes de dormir depois de 60 segundos de inatividade ou 8 segundos de pausa longa. Durante o foco e a pausa curta, ele continua acordado. O modo de movimento reduzido desativa essas ações automáticas. Em Personalizar → Expressão, use Ler livro ou Bocejar.

Para ouvir a troca de acessório use `pet.customize({head: 2}, {feedback: true})`. O efeito só toca quando muda um item de cabeça ou rosto e respeita o modo silencioso.

## Versão 13

Fones ajustados no Tomatão. A cor dourada mantém o ID 4 e passa a se chamar Pomodoro. Durante o sono os Z sobem e, após 1,7 segundo, surge uma bolha que acompanha a respiração. A prévia de cochilo dura 7,5 segundos.

## Versão 12

O cenário fica imóvel durante as animações do Pomi. A troca de fundo altera apenas a opacidade.

## Versão 11
Em Personalizar → Expressão, use Olhar ao redor para testar Wondering. Chame `pet.wondering()` para tocar a animação por 4,71 s. Ela também aparece em repouso com expressão padrão e movimento reduzido desativado. Para trocar o fundo, use `pet.customize({scene: 2})`. A transição dura 430 ms e respeita movimento reduzido.

Os efeitos de carinho, comemoração e cochilo usam Web Audio local. O navegador pode exigir um toque antes de liberar o áudio. Para iniciar em silêncio passe `muted: true` nas opções. Use `pet.setMuted(true)` ou `pet.setMuted(false)` durante a execução. A opção `audioContext` aceita uma função que retorna o AudioContext do app.

## Integração web

Copie pomi.min.js, garden.png e scenes.png juntos para o seu projeto. O arquivo já inclui o Three.js. Mantenha THREE-LICENSE.txt na distribuição.

```html
<div id="pomi" style="width:100%;max-width:360px;margin:auto"></div>
<script src="./pomi.min.js"></script>
<script>
  const pet = Pomi.createPet(document.querySelector('#pomi'))
  pet.setState('idle')
</script>
```

Chame os métodos na mudança de etapa, apenas uma vez por evento. Repetir setState a cada segundo reinicia o tempo de sono.

| Evento do app | Chamada |
| --- | --- |
| Iniciar ou retomar foco | pet.setState('focus') |
| Pausar o relógio ou voltar ao início | pet.setState('idle') |
| Começar pausa curta | pet.setState('shortBreak') |
| Começar pausa longa | pet.setState('longBreak') |
| Forçar cochilo | pet.setState('sleep') |
| Concluir foco e aguardar próxima etapa | pet.setState('idle') seguido de pet.celebrate() |
| Carinho por botão externo | pet.pat() |
| Reiniciar a espera do sono por atividade no app | pet.wake() |
| Remover o componente ao sair da tela | pet.destroy() |

Se o app inicia uma pausa automaticamente, defina a pausa e em seguida chame pet.celebrate(). A comemoração dura 3 segundos. O modo sleep permanece até mudar o estado. Tocar no personagem já faz carinho.

## Editar o personagem

O arquivo src/pomi.js contém a geometria, materiais, luzes, animações e o renderizador 3D por software com oclusão aproximada e textura procedural. O personagem é construído em código. Não há arquivo Blender ou GLB.

Com Node.js e npm instalados, rode `npm install` e depois `npm run build` nesta pasta para atualizar pomi.min.js. Reabra a demonstração.

Em projetos com bundler, também é possível copiar a pasta src completa, instalar `three@0.188.0` e usar:

```js
import { createPet } from './pomi.js'
const pet = createPet(elemento, { idleMs: 60000, napMs: 8000 })
```

Crie uma instância por elemento após a montagem no navegador. Em React, guarde a instância em useRef e chame destroy na limpeza do useEffect. idleMs é a espera no modo livre e napMs é a espera na pausa longa. Ambos são em milissegundos. Para um app nativo, use uma WebView com JavaScript habilitado ou adapte o renderizador à plataforma.

## Versão 10 • Rosto

A boca mantém a mesma altura com e sem óculos. O bigode oculta a boca e a língua em todas as expressões.

## Versão 9 • Personalizar e crescer

A demonstração completa em index.html inclui as abas e salva as preferências no navegador. Para adotar a interface, veja app.js e o CSS de index.html. Para usar só o personagem, carregue pomi.min.js com scenes.png e garden.png ao lado dele. Para módulos, passe scenesUrl e gardenUrl com as URLs das imagens de cenário.

```js
pet.customize({head: 2, face: 1, color: 0, scene: 1, expression: 0, stage: 5})
pet.setState('sad')
pet.pat()
pet.celebrate()
pet.setState('idle')
```

Use um comando por evento. As duas reações temporárias voltam ao estado anterior. O carinho também responde ao toque e ao arrasto. Consulte Pomi.catalog para obter as listas de opções em português, com índices a partir de zero. customize mantém os campos omitidos. A paleta personalizada é aplicada ao Tomatão.

Para crescimento automático, passe pet.customize({stage: Pomi.stageFor(totalDeFocos)}) quando mudar o total histórico. Os IDs dos estágios são 0 (Semente), 1 (Broto), 2 (Mudinha), 3 (Tomatinho bebê), 4 (Tomatinho) e 5 (Tomatão). Os marcos são 0, 2, 5, 10, 15 e 20. Para montar uma lista, use Pomi.stageIds junto de Pomi.catalog.stage. Cada posição da lista corresponde ao ID na mesma posição. O valor -1 é usado apenas na interface de exemplo para lembrar o modo automático. Na integração, use o total do seu próprio app.

O renderizador usa Three.js para as geometrias, câmera e transformações, com rasterização no Canvas 2D. Os cenários são estáticos. Em aparelhos lentos, passe size: 372 em createPet para reduzir o custo. Para miniaturas use still: true e size: 176.

## Visual do jardim

Em Personalizar, selecione o fundo em Cenário. Pronto salva o visual. Cancelar restaura o anterior. Para iniciar diretamente com esse conjunto no seu aplicativo, use:

```js
const pomi = Pomi.createPet(document.querySelector('#pomi'), {
  appearance: { head: 2, face: 1, scene: 1, stage: 5 }
})
```

Deixe a altura do contêiner automática. O componente animado usa 1,58 com ou sem cenário. As miniaturas usam 1,24. A sombra faz parte do canvas transparente. O chapéu, a fita, as folhas e os óculos são geometrias em 3D. A oclusão é aproximada por profundidade e sombreamento nos vértices.

## Luz e oclusão na versão 9

O comando npm run build executa bake.mjs antes de empacotar o componente. O cálculo usa 384 direções de luz para estimar a visibilidade de cada vértice no tomate com cada peça de cabeça. Os valores ficam em src/light.js, já incluídos em pomi.min.js. Mantenha src/effects.js e src/light.js junto de src/pomi.js se importar diretamente o módulo.

A luz dos acessórios é calculada na pose de repouso e acompanha os vértices. A sombra dos braços no corpo é recalculada na animação. Para mudar a geometria, gere o pacote novamente. Para trocar os fundos ou usar o código compilado, basta manter os três arquivos da integração web.

## Apoio e proporções

A escala do personagem depende apenas do estágio. A coroa, o gorro e o chapéu têm encaixe próprio. O corpo interpola a posição e as normais dos vértices entre a pose animada e a base dos pés, preservando o contato com o chão. Os braços permanecem independentes e seguem a curva da barriga em repouso.

## Versão 9 • Acessórios

O encaixe do laço e da flor fica à frente das folhas. O gorro, o chapéu de palha e os fones têm uma inclinação discreta para trás. A Mudinha usa o mesmo conjunto de acessórios e tem iluminação própria para o vaso. O código de exemplo preserva o total de focos e o modo automático de versões anteriores.

## Talo e acessórios

O talo curto aparece a partir da Mudinha. O arco dos fones passa por trás dele e a coroa tem o centro aberto. Sob o gorro e o chapéu de palha, o talo se curva para trás dentro da peça. O talo e o acessório compartilham a transformação das folhas durante as animações.

## Semente, Broto e Pomodoro

A Semente e o Broto têm cabeças esféricas e ficam no vaso. A escala do rosto compensa a compressão vertical do corpo durante as animações para manter os óculos redondos. Os acessórios usam a cabeça como referência de posição. No Broto, as folhas passam pelo centro da coroa, à frente do arco dos fones e por dentro dos chapéus fechados.

Para visualizar a paleta dourada, use pet.customize({stage: 5, color: 4}). Pomodoro é o nome da cor. A demonstração não cobra nem exige desbloqueio. A cor escolhida fica guardada para o Tomatão durante o crescimento.
