// A CADA LANÇAMENTO: acrescente uma entrada no topo, com o mesmo número do versionCode
// (android/app/build.gradle), e escreva as novidades pensando no usuário.
export const RELEASES = [
    {
        version: 4,
        notes: [
            "Personalize seu tomatinho com acessórios, cores e expressões",
            "Alarme contínuo quando o tempo acaba",
        ],
    },
    {
        version: 3,
        notes: [
            "Dê um nome ao seu tomatinho",
            "Tarefas separadas por data",
            "Barra de navegação para chegar mais rápido às telas",
            "Excluiu sem querer? Agora dá para desfazer",
            "Opção de manter a tela ligada durante o foco",
        ],
    },
];

export const CURRENT_VERSION = RELEASES[0].version;
