// A CADA LANÇAMENTO: acrescente uma entrada no topo, com o mesmo número do versionCode
// (android/app/build.gradle), e escreva as novidades pensando no usuário.
export const RELEASES = [
    {
        version: 9,
        notes: [
            "O Tomatinho agora é o Pomyo, em 3D",
            "Novo visual e menu em todas as telas",
            "Tema Lovely",
            "Tamagotchi do Pomyo: cuide do seu Pomyo e ele vai crescer",
            "Cenário e trilha Noite, e novos acessórios para o Pomyo",
            "Lembretes para manter o ritmo de foco",
            "No computador, veja suas tarefas na tela de Foco",
        ],
    },
    {
        version: 5,
        notes: [
            "Personalize o cenário do seu Pomyo",
            "Compartilhe seu progresso com amigos",
        ],
    },
    {
        version: 3,
        notes: [
            "Dê um nome ao seu Pomyo",
            "Tarefas separadas por data",
            "Barra de navegação para chegar mais rápido às telas",
            "Excluiu sem querer? Agora dá para desfazer",
            "Opção de manter a tela ligada durante o foco",
        ],
    },
];

export const CURRENT_VERSION = RELEASES[0].version;
