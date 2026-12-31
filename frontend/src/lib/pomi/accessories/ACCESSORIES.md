# Pomyo · Criar acessórios de cabeça e rosto

Trabalhe em `frontend/src/lib/pomi/accessories/`. Para uma peça comum, o gerador cria o arquivo, adiciona o item ao catálogo e registra o construtor. Modele a peça e ajuste o encaixe no Studio. O motor e as telas já leem o catálogo.

## Criar a peça

Em `frontend`, use Node 24. Escolha um dos exemplos abaixo e troque o ID e o nome antes de executar.

```sh
npm run accessory -- head wizard "Chapéu de mago" top closed
npm run accessory -- face freckles "Sardas" cheek
```

Use um ID único entre as duas categorias, iniciado por letra minúscula e formado apenas por letras de a a z e algarismos. O ID também vira um identificador JavaScript. Evite palavras reservadas. O nome entre aspas é o rótulo exibido.

| Categoria | Âncora | Uso |
|---|---|---|
| head | top | Chapéus e coroas |
| head | front | Enfeite à frente do talo |
| head | back | Arco atrás do talo |
| head | side | Presilha lateral |
| face | eyes | Centro entre os olhos |
| face | cheek | Bochecha à esquerda de quem olha |
| face | mouth | Centro da boca |

Acrescente `closed` só em peças de cabeça que cobrem todo o topo. O talo se dobra sob a peça. Em uma coroa aberta, ele atravessa o centro. Preserve a Semente sem broto e as duas folhas do Broto. A âncora define a origem inicial. O encaixe final exige inspeção.

## Modelar em coordenadas locais

O gerador deixa uma esfera no ponto escolhido. Substitua o conteúdo de `head/<id>.js` ou `face/<id>.js`. Na vista frontal, X cresce para a direita, Y para cima e Z em direção ao observador. O grupo já está na âncora. Mantenha `centered: true` nas peças novas.

Exemplo para substituir a esfera de uma peça lateral por uma presilha de três contas.

```js
export default function build(parent, { group, ball, young }) {
  const clip = group(parent);
  clip.rotation.z = -0.2;
  clip.scale.setScalar(young ? 0.9 : 1);
  for (const i of [-1, 0, 1]) {
    const color = i === 0 ? 0xffcb56 : 0xff8899;
    ball(clip, color, i * 0.115, 0, 0, 0.069, 0.069, 0.052, 0.08);
  }
}
```

- `ball(parent, cor, x, y, z, raioX, raioY, raioZ, brilho)` cria um elipsoide.
- `line(parent, cor, raio, ...pontos)` cria um tubo. Cada ponto é um vetor `[x, y, z]`.
- `group(parent)` permite transformar várias partes juntas. `mesh(parent, geometria, cor, x, y, z, brilho)` aceita geometria Three.js indexada com normais.
- `young` vale para Semente e Broto. A Mudinha usa vaso e já tem folhas de tomate. Use ajustes por estágio para as diferenças restantes.
- A rotação no código usa radianos. O Studio e os valores `rx`, `ry` e `rz` do JSON usam graus. Use escala uniforme para manter círculos redondos.

## Ajustar e salvar

1. Execute `npm run dev`, abra `/design.html` e selecione a peça em **Encaixe**.
2. Comece em **Todos os estágios**. Ajuste posição, inclinação, escala, tonalidade e brilho. **Girar** muda só a câmera de inspeção.
3. Corrija exceções em **Estágio atual**. Use **Fixar visual A** para comparar. Exporte a prancha PNG para revisão.
4. Use **Exportar JSON** antes de fechar o Studio. Incorpore as chaves revisadas a `fits.json`, preservando os ajustes de outras pessoas. Importar no Studio substitui os valores em memória.
5. Em `catalog.ts`, confira o nome e o desbloqueio. As opções atuais são `"free"`, `"pro"` e `{ pomodoros: 5 }`, com o número desejado. Novos itens começam livres. Preserve IDs antigos e acrescente itens ao fim da lista.

Neste exemplo ilustrativo, o Broto herda a escala geral e substitui apenas a altura.

```json
{
  "head.wizard": { "scale": 0.95, "y": -0.02 },
  "head.wizard.1": { "y": -0.04 }
}
```

Os estágios de 0 a 5 são Semente, Broto, Mudinha, Tomatinho bebê, Tomatinho e Tomatão.

## Onde fazer exceções

| Arquivo | Responsabilidade |
|---|---|
| `catalog.ts` e `builders.js` | Metadados e registro dos modelos |
| `mount.js` | Âncoras, pivô, material e transformações |
| `fit.ts` e `fits.json` | Ajustes gerais e por estágio |
| `placement.js` | Talo, máscara, boca, sobrancelhas, sombra de contato e espaço para a luva e os Zs |
| `legacy.js` | Pivôs e iluminação dos seis modelos originais de cabeça |

Se um bigode novo precisar ocultar a boca, trate o ID em `placement.js`. A âncora `mouth` por si só mantém a boca visível. Evite condições por índice em `pomi.js` ou nas reações. Para as peças antigas, preserve a ordem e a contagem de vértices das malhas com luz pré-calculada. Uma alteração pode deslocar as sombras do vaso e das mãos. O Studio não recalcula essa luz ao mover a peça.

## Verificar antes do PR

Em `frontend`, rode `node --test scripts/*.test.mjs`, `npm run build` e `npm run lint`. Confira os seis estágios de frente, de perfil e em três quartos. Combine cabeça e rosto. Teste Carinho, Sono, Leitura e Comemorar. Procure interseções com o talo e as folhas, peças flutuando, olhos encobertos, mudanças de tamanho e sombras deslocadas. Os testes verificam regras e registros. A revisão de colisões continua visual.

## Coleções

Depois de gerar a peça, adicione o ID a uma única lista `head` ou `face` em
`collections.ts`. Para um novo cenário, use o mesmo ID de `petLook.ts` e
associe uma peça em `scenePieces`, na coleção Cenários. Preserve a ordem de `catalog.ts`
para manter os índices do motor. Use `retired` para arquivar um ID sem invalidar visuais salvos.
O botão Remover aplica `none` fora da grade. O filtro do app e os grupos do Studio usam a mesma lista.

Em `frontend`, rode `node --test scripts/*.test.mjs` com Node 24. O teste
de coleções monta cada acessório de cenário nos seis estágios e verifica
a posição e a distância aproximada ao corpo. Para avaliar interseções finas,
gire o personagem de perfil no Studio e confira também as reações.

### Focinhos de animais

Use a âncora `mouth` com `centered: true` e registre o estilo em
`animalMuzzle.js`. O construtor da peça chama `animalMuzzle(parent, kit, id)`.
A base comum cuida do nariz, da boquinha e da origem dos bigodes opcionais.
A sombra de contato e a ocultação da boca original seguem esse registro.

### Companheiros

Use `../companions/` para personagens que vivem ao lado do Pomyo. O campo
`companion` é independente de cabeça, rosto, cílios e cenário. A aba Amigos
permite escolher um por vez. Cadastre o ID em `companions/catalog.ts` e
o modelo em `companions/index.js`. Confira o retrato isolado, o espaço entre
os personagens, a sombra e as reações nos seis estágios. Preserve os IDs
antigos em `retired` e os índices do catálogo ao migrar uma peça.

### Folhas do Pomyo

Preserve a geometria, a posição e a animação das cinco folhas em todos os
visuais. Para corrigir interseções, ajuste a altura, a inclinação ou o perfil
da aba no arquivo do chapéu. No Broto, uma cobertura fechada pode ocultar o
broto inteiro sem deformar suas folhas. Confira de frente, de lado e durante
o carinho e a comemoração.
