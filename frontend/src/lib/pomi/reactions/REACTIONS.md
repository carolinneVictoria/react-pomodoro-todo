# Pomyo · Criar reações

Comece em `frontend/src/lib/pomi/reactions/`. Para um gesto simples, basta criar um arquivo e editar `catalog.js`. A aba Reações do Studio usa esse catálogo.

## Exemplo de uma ação nova

1. Copie `TEMPLATE.js` para `nod.js`. O identificador, o arquivo e a chave no catálogo devem ter o mesmo nome.
2. Escreva o movimento em `nod.js`. Aqui o pet inclina a cabeça em ritmo suave e olha um pouco para baixo.

```js
export function apply(p, { w, clock }) {
  const nod = w * (0.5 - 0.5 * Math.cos(clock * 4));
  p.pitch = 0.12 * nod;
  p.eyeY = -0.14 * nod;
}
```

Para sincronizar o gesto com o início do clique, use `seconds` no lugar de `clock` e mantenha uma pose fixa quando o movimento reduzido estiver ativo. O relógio global pode começar em qualquer fase.

3. Em `catalog.js`, importe o arquivo no topo e acrescente a entrada dentro de `reactions`. Os trechos abaixo são um exemplo, sem registro no app.

```js
import * as nod from "./nod.js";
```

```js
nod: { label: "Concordar", mode: "action", duration: 3250, module: nod },
```

4. Abra o Studio em `/design.html` e clique em **Concordar**. No app, use `pet.react("nod")`. A chamada devolve falso se o pet estiver ocupado. O registro mantém a ação manual. Para incluir uma ação espontânea, ajuste também `routine.js`.

## Como o movimento funciona

A cada quadro, `pose.js` prepara uma pose neutra e chama `apply` da reação ativa. Altere apenas os campos necessários. O pet continua respirando, piscando e apoiado no chão.

| Entrada | Uso |
|---|---|
| `w` | Intensidade de 0 a 1. Já inclui entrada e saída. Multiplique os deslocamentos por ela. |
| `clock` | Tempo global em segundos. Vale zero na imagem estática ou com movimento reduzido. |
| `seconds` | Tempo local da ação em segundos. Veja o espirro em `sneeze.js`. |
| `pot`, `young` | Vaso nos três primeiros estágios. Cabeça esférica na Semente e no Broto. |

| Campo da pose | Resultado | Referência |
|---|---|---|
| `pitch`, `yaw`, `roll` | Inclinações em radianos nos eixos X, Y e Z | `stars.js`, `dance.js` |
| `height`, `leaves`, `bud` | Variação da altura e rotação das folhas e do broto | `stretch.js` |
| `eyeX`, `eyeY`, `lids`, `blush` | Olhar, abertura dos olhos e rubor | `shy.js` |
| `close`, `smile`, `round` | Olhos fechados, arco feliz e boca redonda | `happy.js`, `surprise.js` |
| `raise`, `release` | Rotação dos braços e liberação gradual da borda do vaso | `stretch.js` |
| `grip`, `target` | Peso e destino local das pontas das mãos, em [X, Y, Z]. X é espelhado automaticamente. | `magic.js`, `cold.js` |

Mantenha os ombros dentro do corpo. Objetos podem flutuar. Para alcançar um objeto, use `grip` com `target` e confira o perfil. O livro usa o encaixe próprio de `../reading.js`. Preserve o contato dos pés, o apoio do vaso, o talo e o tamanho do personagem.

## Onde editar

- **Ação simples** — `mode: "action"` usa duração em milissegundos. O bloqueio de 750 ms após a ação é compartilhado. Evite timers e loops de animação próprios.
- **Estado contínuo** — `mode: "state"` usa `pet.setState` e duração nula. Fome, tédio, tristeza e sono dependem do estado da aplicação. Preserve os identificadores públicos e os tipos em `../pomi.d.ts`.
- **Cuidado** — `eat.js` usa rega no vaso e comida fora dele. `play.js` controla a bola. Os controles próprios usam `mode: "care"`. Os modelos compartilhados estão em `../care.js`.
- **Expressão** — `happy.js` representa Radiante e usa `mode: "expression"`. As expressões persistentes são selecionadas pelo visual.
- **Casos especiais** — `read.js` contém o livro e a varredura do olhar. `pat.js` contém luva e corações. `sleep.js` desenha a bolha e os Zs. Estes módulos também usam funções específicas chamadas pela pose ou pelo relógio. Para um objeto novo, crie a geometria uma vez por pet, esconda na saída e confira interrupções e trocas de estágio.
- **Código comum** — `runtime.js` controla o tempo, as entradas, a prioridade e os efeitos sincronizados. `pose.js` aplica movimentos ao modelo. `routine.js` seleciona ações espontâneas. `../pomi.js` constrói o personagem, integra o motor e renderiza a cena.

## Antes de entregar

Em `frontend`, com Node 24, execute `node --test scripts/*.test.mjs`, `npm run build` e `npm run lint`. Rode `npm run dev` para testar no Studio. Confira os seis estágios de frente e dos dois lados, com e sem acessórios. Verifique a entrada, a saída, o retorno ao repouso, cliques repetidos, o modo sem som e o movimento reduzido.
