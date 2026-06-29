/* ==========================================================================
   JavaScript para o Quiz de Bandeiras - Copa do Mundo 2026
   Criado para a disciplina de Programação para Internet 1
   ========================================================================== */

// --- Estado do Jogo (Variáveis Globais de Controle) ---
let todosPaises = [];        // Armazenará a lista completa carregada do JSON
let paisesRestantes = [];    // Cópia da lista para controlar as rodadas (removendo os já sorteados)
let pontuacao = 0;           // Quantidade de acertos do usuário
let totalPerguntas = 48;     // Total de rodadas/bandeiras no quiz
let paisCorretoAtual = null; // O país da rodada atual

// --- Elementos do DOM (Interface) ---
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const progressText = document.getElementById('progress-text');
const scoreText = document.getElementById('score-text');
const flagImage = document.getElementById('flag-image');
const optionsGrid = document.getElementById('options-grid');
const feedbackPanel = document.getElementById('feedback-panel');
const feedbackMessage = document.getElementById('feedback-message');
const nextButton = document.getElementById('next-btn');
const finalScoreText = document.getElementById('final-score');
const performanceMsg = document.getElementById('performance-msg');
const restartButton = document.getElementById('restart-btn');

// --- Inicialização do Jogo ao Carregar a Página ---
document.addEventListener('DOMContentLoaded', () => {
  carregarPaises();
  
  // Eventos dos botões de navegação
  nextButton.addEventListener('click', proximaRodada);
  restartButton.addEventListener('click', reiniciarJogo);
});

/**
 * Função para carregar a lista de países a partir de um arquivo JSON.
 * Ensina aos alunos o uso do fetch() e tratamento de promessas de forma simples.
 */
function carregarPaises() {
  fetch('paises.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Erro ao carregar o arquivo JSON com os países.');
      }
      return response.json();
    })
    .then(data => {
      todosPaises = data;
      iniciarJogo();
    })
    .catch(error => {
      console.error(error);
      alert('Aviso: Certifique-se de abrir esta página a partir de um servidor local (ex: Live Server) para que o fetch() funcione corretamante devido a políticas de CORS.');
    });
}

/**
 * Inicia as configurações básicas do jogo.
 */
function iniciarJogo() {
  pontuacao = 0;
  // Criamos uma cópia rasa da lista de países para ir retirando à medida que jogamos
  paisesRestantes = [...todosPaises];
  
  // Embaralha a lista completa de países usando a lógica Fisher-Yates
  embaralhar(paisesRestantes);
  
  // Mostra a tela de jogo e esconde a tela final
  gameScreen.classList.remove('hidden');
  endScreen.classList.add('hidden');
  
  // Limpa o placar na interface
  atualizarPlacar();
  
  // Inicia a primeira rodada
  proximaRodada();
}

/**
 * Avança para a próxima rodada ou finaliza o jogo caso acabem as bandeiras.
 */
function proximaRodada() {
  // Esconde o painel de feedback da rodada anterior
  feedbackPanel.classList.add('hidden');
  
  // Limpa o grid de opções de resposta
  optionsGrid.innerHTML = '';

  // Verifica se ainda temos países a serem exibidos ou se o jogo terminou
  const indexAtual = totalPerguntas - paisesRestantes.length;

  if (indexAtual >= totalPerguntas || paisesRestantes.length === 0) {
    finalizarJogo();
    return;
  }

  // Remove o primeiro país da lista embaralhada para ser a bandeira correta da vez
  paisCorretoAtual = paisesRestantes.shift();

  // Atualiza o progresso visual (ex: "Bandeira 1 de 48")
  progressText.textContent = `${indexAtual + 1} / ${totalPerguntas}`;

  // Define a imagem da bandeira (pasta bandeiras/ + código do país + .jpg)
  flagImage.src = `bandeiras/${paisCorretoAtual.code}.jpg`;
  flagImage.alt = `Bandeira misteriosa`;

  // Gera as 4 opções de botões na interface
  criarOpcoesResposta();
}

/**
 * Cria 4 botões de opção: 1 com o país correto e 3 com países aleatórios incorretos.
 */
function criarOpcoesResposta() {
  // 1. Cria uma lista temporária contendo o país correto
  const opcoes = [paisCorretoAtual];
  
  // 2. Seleciona 3 outros países aleatórios de TODOS os países para servir de distratores (opções erradas)
  // Filtrando para garantir que não adicionamos o país correto novamente
  const outrosPaises = todosPaises.filter(p => p.code !== paisCorretoAtual.code);
  embaralhar(outrosPaises);
  
  // Adiciona as 3 primeiras opções incorretas na lista
  for (let i = 0; i < 3; i++) {
    opcoes.push(outrosPaises[i]);
  }

  // 3. Embaralha as 4 opções para que a resposta correta não fique sempre na mesma posição
  embaralhar(opcoes);

  // 4. Cria e renderiza os botões no HTML
  opcoes.forEach(pais => {
    const botao = document.createElement('button');
    botao.classList.add('btn', 'btn-option');
    botao.textContent = pais.name;
    // Vincula o clique do botão para validar a resposta
    botao.addEventListener('click', () => verificarResposta(pais, botao));
    optionsGrid.appendChild(botao);
  });
}

/**
 * Trata o clique do aluno em uma opção, dando feedback visual imediato.
 * @param {Object} paisSelecionado - O objeto do país que o usuário clicou.
 * @param {HTMLElement} botaoClicado - O elemento do botão que foi clicado.
 */
function verificarResposta(paisSelecionado, botaoClicado) {
  // Desabilita todos os botões de opções após o primeiro clique para evitar trapaças
  const botoes = optionsGrid.querySelectorAll('.btn-option');
  botoes.forEach(btn => btn.disabled = true);

  const acertou = (paisSelecionado.code === paisCorretoAtual.code);

  if (acertou) {
    // Adiciona classe de acerto (verde) ao botão correto
    botaoClicado.classList.add('correct');
    feedbackMessage.textContent = '🎉 Parabéns! Você acertou!';
    feedbackMessage.style.color = 'var(--success-color)';
    pontuacao++;
    atualizarPlacar();
  } else {
    // Adiciona classe de erro (vermelho) ao botão clicado
    botaoClicado.classList.add('wrong');
    feedbackMessage.textContent = `❌ Ops, incorreto! A resposta correta era: ${paisCorretoAtual.name}`;
    feedbackMessage.style.color = 'var(--danger-color)';

    // Destaca também o botão que tinha a resposta correta em verde para ajudar no aprendizado
    botoes.forEach(btn => {
      if (btn.textContent === paisCorretoAtual.name) {
        btn.classList.add('correct');
      }
    });
  }

  // Revela o painel com a mensagem e o botão de ir para a próxima rodada
  feedbackPanel.classList.remove('hidden');
}

/**
 * Atualiza o painel de pontuação e progresso
 */
function atualizarPlacar() {
  scoreText.textContent = pontuacao;
}

/**
 * Exibe a tela final com a pontuação final e mensagem de desempenho personalizada.
 */
function finalizarJogo() {
  gameScreen.classList.add('hidden');
  endScreen.classList.remove('hidden');

  finalScoreText.textContent = `${pontuacao} / ${totalPerguntas}`;

  // Mensagem personalizada baseada no aproveitamento
  const percentual = (pontuacao / totalPerguntas) * 100;
  if (percentual === 100) {
    performanceMsg.textContent = '🏆 Espetacular! Você gabaritou o quiz!';
    performanceMsg.style.color = 'var(--success-color)';
  } else if (percentual >= 80) {
    performanceMsg.textContent = '🌟 Excelente! Você conhece muito sobre futebol e geografia!';
    performanceMsg.style.color = '#38bdf8';
  } else if (percentual >= 50) {
    performanceMsg.textContent = '👍 Bom trabalho! Dá para melhorar estudando mais.';
    performanceMsg.style.color = 'var(--text-main)';
  } else {
    performanceMsg.textContent = '😅 Que tal treinar mais um pouco e tentar novamente?';
    performanceMsg.style.color = 'var(--danger-color)';
  }
}

/**
 * Reinicia o jogo a partir do zero.
 */
function reiniciarJogo() {
  iniciarJogo();
}

/**
 * Função utilitária para embaralhar um array utilizando o algoritmo de Fisher-Yates.
 * Muito útil para os estudantes aprenderem lógica de algoritmos sem usar sort(() => Math.random() - 0.5),
 * que é considerado enviesado e ineficiente.
 * @param {Array} array - O array a ser embaralhado (modificado in-place).
 */
function embaralhar(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Troca os elementos de posição (destructuring assignment)
    [array[i], array[j]] = [array[j], array[i]];
  }
}
