// Dados do Quiz
const quizQuestions = [
  {
    id: 1,
    question: "O que é um gato elétrico?",
    options: [
      "Uma ferramenta de segurança para desligar a energia em caso de emergência.",
      "Qualquer ligação elétrica feita fora das normas, usando materiais inadequados.",
      "Um tipo de extensão elétrica certificada e segura para uso em canteiros de obras.",
      "Um dispositivo de proteção que desarma a energia em caso de fuga de corrente."
    ],
    correctAnswer: 1,
    explanation: "Um gato é uma ligação improvisada feita fora das normas com materiais inadequados. Essas ligações são extremamente perigosas e proibidas, pois podem causar sobrecarga, curtos-circuitos, incêndios e choques fatais. Sempre solicite um eletricista qualificado para qualquer instalação elétrica."
  },
  {
    id: 2,
    question: "Por que é perigoso cortar o pino de aterramento de um plug?",
    options: [
      "Porque o plug não encaixará corretamente na tomada.",
      "Porque tornará a ferramenta mais pesada e difícil de usar.",
      "Porque o pino de aterramento é sua proteção contra choques elétricos.",
      "Porque isso anulará a garantia do equipamento."
    ],
    correctAnswer: 2,
    explanation: "O pino de aterramento (o pino do meio) é um componente crítico de segurança que protege você contra choques elétricos. Nunca corte ou remova este pino. Se um plug não se encaixa em uma tomada, use um adaptador certificado em vez de modificar o plug."
  },
  {
    id: 3,
    question: "Qual é o procedimento CORRETO ao usar máquinas e equipamentos com cabo?",
    options: [
      "Posicionar o cabo na frente da ferramenta para melhor controle.",
      "Usar o cabo mesmo se estiver cortado, desde que seja remendado com fita isolante.",
      "Inspecionar o cabo antes de usar e mantê-lo sempre atrás de você, longe da área de corte.",
      "Deixar o cabo solto no chão para evitar que ele se enrosque."
    ],
    correctAnswer: 2,
    explanation: "Sempre inspecione o cabo antes de usar qualquer ferramenta elétrica. Se estiver cortado ou remendado com fita, NÃO USE. Posicione o cabo sempre atrás de você, longe da área de corte. Um corte no cabo pode energizar a ferramenta e causar um choque grave."
  },
  {
    id: 4,
    question: "O que você deve fazer se encontrar uma extensão ou tomada molhada em um canteiro de obras?",
    options: [
      "Secar rapidamente com um pano e continuar usando normalmente.",
      "Usar luvas de borracha para proteger as mãos ao manusear.",
      "Sinalizar o local e avisar imediatamente seu supervisor. Não usar o equipamento.",
      "Ligar a extensão em um local mais seco e continuar o trabalho."
    ],
    correctAnswer: 2,
    explanation: "Água e eletricidade são inimigos mortais. A água transforma uma pequena falha elétrica em um acidente fatal. Nunca manuseie equipamentos elétricos com as mãos ou luvas molhadas. Se encontrar extensões ou tomadas em locais que podem molhar, sinalize e avise seu supervisor imediatamente."
  },
  {
    id: 5,
    question: "Em caso de acidente com choque elétrico, qual é o primeiro passo que você deve tomar?",
    options: [
      "Tocar na vítima para tentar ajudá-la imediatamente.",
      "Chamar o SAMU antes de fazer qualquer outra coisa.",
      "NÃO TOCAR NA VÍTIMA e procurar desligar a energia (disjuntor ou chave geral).",
      "Jogar água na vítima para interromper o choque."
    ],
    correctAnswer: 2,
    explanation: "O primeiro passo é NUNCA TOCAR NA VÍTIMA, pois você pode se tornar a próxima vítima. Procure imediatamente desligar a energia no disjuntor ou chave geral. Se não conseguir, use um objeto seco e não condutor (madeira ou plástico) para afastar a vítima da fonte. Somente após garantir a segurança, chame o SAMU e o responsável pela segurança."
  }
];

// Estado do Quiz
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null;

// Funções de Navegação
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;
    showScreen('question-screen');
    loadQuestion();
}

function goToMenu() {
    const basePath = window.location.pathname.includes('/quiz/') 
        ? '../' 
        : '/';
    window.location.href = basePath + 'index.html';
}

function loadQuestion() {
    const question = quizQuestions[currentQuestionIndex];
    selectedAnswer = null;

    // Atualizar progresso
    const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    document.getElementById('question-number').textContent = currentQuestionIndex + 1;
    document.getElementById('total-questions').textContent = quizQuestions.length;
    document.getElementById('progress-percent').textContent = Math.round(progress) + '%';
    document.getElementById('progress-fill').style.width = progress + '%';

    // Carregar pergunta
    document.getElementById('question-text').textContent = question.question;

    // Carregar opções
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.innerHTML = `
            <div class="option-content">
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${option}</span>
            </div>
        `;
        button.onclick = () => selectAnswer(index);
        optionsContainer.appendChild(button);
    });

    // Esconder explicação
    document.getElementById('explanation-container').classList.add('hidden');
}

function selectAnswer(index) {
    if (selectedAnswer !== null) return;
    
    selectedAnswer = index;
    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = index === question.correctAnswer;
    
    if (isCorrect) {
        score++;
    }

    // Atualizar visual das opções
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
        btn.classList.add('disabled');
        if (idx === question.correctAnswer) {
            btn.classList.add('correct');
        }
        if (idx === index && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });

    // Mostrar explicação
    const explanationContainer = document.getElementById('explanation-container');
    const explanation = document.getElementById('explanation');
    explanation.innerHTML = `
        <div class="explanation-header ${isCorrect ? 'correct' : 'incorrect'}">
            <span class="explanation-icon">${isCorrect ? '✓' : '✗'}</span>
            <h3>${isCorrect ? 'Correto!' : 'Incorreto'}</h3>
        </div>
        <p>${question.explanation}</p>
    `;
    explanationContainer.classList.remove('hidden');

    // Atualizar botão de próxima
    const nextBtn = document.getElementById('next-btn');
    if (currentQuestionIndex === quizQuestions.length - 1) {
        nextBtn.textContent = 'Ver Resultado';
    } else {
        nextBtn.textContent = 'Próxima Pergunta';
    }
}

function nextQuestion() {
    if (currentQuestionIndex < quizQuestions.length - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    const percentage = Math.round((score / quizQuestions.length) * 100);
    
    document.getElementById('score-display').textContent = `${score}/${quizQuestions.length}`;
    document.getElementById('percentage').textContent = `${percentage}% de acertos`;
    document.getElementById('correct-count').textContent = `${score} Corretas`;
    document.getElementById('incorrect-count').textContent = `${quizQuestions.length - score} Incorretas`;

    // Avaliação
    let evaluation;
    if (score === 5) {
        evaluation = {
            title: "Excelente!",
            message: "Você domina os conceitos de segurança elétrica.",
            color: "green"
        };
    } else if (score === 4) {
        evaluation = {
            title: "Muito bom!",
            message: "Você compreendeu bem os conceitos principais.",
            color: "blue"
        };
    } else if (score === 3) {
        evaluation = {
            title: "Satisfatório",
            message: "Revise os conceitos sobre os quais teve dúvida.",
            color: "yellow"
        };
    } else {
        evaluation = {
            title: "Atenção!",
            message: "Recomenda-se revisar toda a apresentação antes de trabalhar com equipamentos elétricos.",
            color: "red"
        };
    }

    const evaluationEl = document.getElementById('evaluation');
    evaluationEl.className = `evaluation ${evaluation.color}`;
    evaluationEl.innerHTML = `
        <h2>${evaluation.title}</h2>
        <p>${evaluation.message}</p>
    `;

    // Atualizar troféu
    const trophy = document.getElementById('trophy');
    if (score >= 4) {
        trophy.textContent = '🏆';
        trophy.className = 'trophy green';
    } else if (score === 3) {
        trophy.textContent = '🥈';
        trophy.className = 'trophy yellow';
    } else {
        trophy.textContent = '⚠️';
        trophy.className = 'trophy red';
    }

    showScreen('results-screen');
}

function restartQuiz() {
    startQuiz();
}

