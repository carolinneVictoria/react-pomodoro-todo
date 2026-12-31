# Pomyo · DEV DESIGN

Em `frontend`, execute `npm run dev` e abra `/design.html` no endereço local do Vite. Essa entrada separada fica fora do build normal. Ela usa o motor real e simula os cuidados em memória.

- Escolha o estágio e o visual. A cor do fruto maduro aparece no Tomatão.
- Use **Repetir** para comparar uma pose entre estágios. **Automático** repõe os dois controles em 80% e retoma a rotina.
- Em 30% ou menos de saciedade, o pet fica cansado. Com saciedade acima disso e diversão em 30% ou menos, ele apoia o rosto nas mãos. No app a tristeza por ausência prolongada tem prioridade. Durante um timer ativo, prevalece a rotina do timer.
- Confira os pontos de contato do vaso, o espaço acima dos chapéus e a passagem do livro na frente do vaso. Compare **Comemorar** com **Vergonha** e **Estrelinha**. Teste o botão **Carinho** e o toque direto no pet.

Os IDs persistidos ficam em `src/lib/petLook.ts`. Mantenha os índices de `src/lib/pomi/appearance.ts` estáveis. As geometrias extras em `src/lib/pomi/extras.js` ficam fora da sequência de malhas usada pela iluminação pré-calculada.

## Encaixe no talo

Acessórios abertos deixam o talo visível acima da silhueta. A coroa envolve o talo e o arco dos fones passa atrás dele. Somente peças que cobrem o topo inteiro podem ocultá-lo. Preserve a Semente sem broto e as duas folhas do Broto. Confira os seis estágios com e sem o acessório, inclusive em movimento.

## Pomyo Studio

Abra `/design.html` no servidor Vite. O editor também funciona na versão HTML empacotada. Alterações ficam em memória. Salve o JSON antes de fechar a página.

1. Escolha o estágio, a cabeça e o rosto abaixo do Pomyo. Em **Encaixe**, escolha a peça que deseja editar.
2. Ajuste primeiro **Todos os estágios**. Use **Estágio atual** para corrigir só um deles. Cada exceção substitui apenas os campos editados. Restaurar peça limpa o escopo selecionado.
3. **Girar** muda a vista, sem gravar a rotação no item. Nos controles da peça, Z positivo aproxima do observador. O brilho altera o reflexo e a tonalidade multiplica as cores originais. Branco preserva as cores.
4. **Fixar visual A** guarda uma cópia da configuração. Troque acessórios ou ajuste um controle e compare as duas fileiras. Clique na miniatura para mudar o estágio.
5. Confira em **Reações** as mãos, o livro, as folhas e as expressões. **Prancha PNG** exporta o visual atual em seis estágios e cinco vistas ou poses. O contorno vermelho indica pixels opacos na borda. Confira as interseções visualmente. A iluminação pré-calculada não é refeita ao arrastar uma peça.
6. **Exportar JSON** guarda todos os ajustes. Importar substitui os ajustes locais. Para aplicar no app, copie o JSON revisado para `src/lib/pomi/accessories/fits.json`. Confira o diff para preservar mudanças de outros colaboradores. O JSON não muda desbloqueios ou dados do usuário.

## Criar um acessório

Em `frontend`, escolha um identificador novo em minúsculas, iniciado por letra. Exemplos independentes:

```sh
npm run accessory -- head wizard "Chapéu de mago" top closed
npm run accessory -- face freckles "Sardas" cheek
```

O comando cria uma esfera de teste e registra a peça em `src/lib/pomi/accessories`. Substitua a esfera no arquivo gerado em `head/` ou `face/`. O construtor recebe um grupo e ferramentas como `ball`, `line`, `mesh`, `group`, `star` e `young`. A origem da peça nova já está no ponto de encaixe. Nos modelos antigos o pivô preserva as coordenadas originais.

- Cabeça aceita `top`, `front`, `back` e `side`. Acrescente `closed` só quando o item cobrir toda a cabeça.
- Rosto aceita `eyes`, `cheek` e `mouth`. O ponto de bochecha fica à esquerda de quem olha a tela.
- Em `catalog.ts`, revise nome e desbloqueio. Itens novos começam livres. Preserve a ordem dos itens antigos para manter os índices de iluminação e as escolhas existentes.
- Antes do PR, rode `node --test scripts/accessories.test.mjs` com Node 24, `npm run build` e `npm run lint`. Anexe a prancha para revisão de arte.

## Movimento fora do vaso

Use **Caminhar** para examinar o ciclo girando a vista, **Sair e voltar** para a travessia e **Parar** para voltar ao centro. Os três controles só aparecem a partir do Tomatinho bebê. O motor aceita `customize({stride:"walk"})`, `customize({stride:"cross"})` e `customize({stride:""})`. O app não dispara essas ações automaticamente. O movimento usa o eixo Z local para o passo e o X da cena para o deslocamento. Os testes estão em `scripts/stride.test.mjs`.
