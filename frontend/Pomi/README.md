# Pomi • Pet 3D para Pomodoro

Carol, extraia o ZIP e abra **demo.html** no navegador. Dá para testar as animações sem instalar nada. O relógio, os alertas e a contagem de ciclos continuam sob controle do seu app.

## Integração web

Copie pomi.min.js para o seu projeto. O arquivo já inclui o Three.js. Mantenha THREE-LICENSE.txt na distribuição.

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

O arquivo src/pomi.js contém a geometria, materiais, luzes, animações e o renderizador alternativo para quando o WebGL não estiver disponível. O personagem é construído em código. Não há arquivo Blender ou GLB.

Com Node.js e npm instalados, rode `npm install` e depois `npm run build` nesta pasta para atualizar pomi.min.js. Reabra a demonstração.

Em projetos com bundler, também é possível copiar src/pomi.js, instalar `three@0.188.0` e usar:

```js
import { createPet } from './pomi.js'
const pet = createPet(elemento, { idleMs: 60000, napMs: 8000 })
```

Crie uma instância por elemento após a montagem no navegador. Em React, guarde a instância em useRef e chame destroy na limpeza do useEffect. idleMs é a espera no modo livre e napMs é a espera na pausa longa. Ambos são em milissegundos. Para um app nativo, use uma WebView com JavaScript habilitado ou adapte o renderizador à plataforma.
