# Segurança Elétrica - Jogo Educativo

Aplicação educativa sobre segurança elétrica com jogo 3D interativo e quiz.

## 🎮 Funcionalidades

- **Jogo 3D**: Explore uma casa virtual e identifique riscos elétricos
- **Quiz Interativo**: Teste seus conhecimentos sobre segurança elétrica
- **Material Educativo**: PDF com informações sobre prevenção de riscos elétricos

## 🚀 Deploy no GitHub Pages

### Configuração Inicial

1. No repositório GitHub, vá em **Settings** > **Pages**
2. Em **Source**, selecione **GitHub Actions**
3. Faça push deste código para o repositório

O deploy é automático - não precisa de build!

### Estrutura do Projeto

```
HST/
├── index.html              # Menu principal
├── styles.css             # Estilos do menu e jogo
├── game/                  # Jogo 3D
│   ├── index.html
│   ├── game.js
│   └── styles.css
├── quiz/                  # Quiz em HTML/JS puro
│   ├── index.html
│   ├── quiz.js
│   └── quiz.css
└── Prevenção_Riscos_Eletricos_Teoria.pdf
```

## 📝 Como Usar

1. Acesse o menu principal
2. Escolha entre:
   - **Jogar**: Jogo 3D interativo
   - **Quiz**: Teste seus conhecimentos
   - **Saiba Mais**: Material educativo em PDF

## 🛠️ Tecnologias

- **Jogo**: Three.js
- **Quiz**: HTML + CSS + JavaScript puro
- **Deploy**: GitHub Pages + GitHub Actions

## 📄 Licença

Este projeto é educacional e destinado ao ensino de segurança elétrica.

