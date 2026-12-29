# Pomyo · DEV DESIGN

Em `frontend`, execute `npm run dev` e abra `/design.html` no endereço local do Vite. Essa entrada separada fica fora do build normal. Ela usa o motor real e simula os cuidados em memória.

- Escolha o estágio e o visual. A cor do fruto maduro aparece no Tomatão.
- Use **Repetir** para comparar uma pose entre estágios. **Automático** repõe os dois controles em 80% e retoma a rotina.
- Em 30% ou menos de saciedade, o pet fica cansado. Com saciedade acima disso e diversão em 30% ou menos, ele apoia o rosto nas mãos. No app a tristeza por ausência prolongada tem prioridade. Durante um timer ativo, prevalece a rotina do timer.
- Confira os pontos de contato do vaso, o espaço acima dos chapéus e a passagem do livro na frente do vaso. Compare **Comemorar** com **Vergonha** e **Estrelinha**. Teste o botão **Carinho** e o toque direto no pet.

Os IDs persistidos ficam em `src/lib/petLook.ts`. Mantenha os índices de `src/lib/pomi/appearance.ts` estáveis. As geometrias extras em `src/lib/pomi/extras.js` ficam fora da sequência de malhas usada pela iluminação pré-calculada.
