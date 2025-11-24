# Jogo de Segurança Elétrica

Jogo educativo 3D desenvolvido com Three.js para ensinar segurança elétrica em ambiente doméstico.

## Como Executar

1. Abra o arquivo `index.html` em um navegador moderno (Chrome, Firefox, Edge)
2. Clique na tela para ativar os controles do mouse
3. Use as teclas **WASD** para se mover
4. Use o **mouse** para olhar ao redor
5. Aproxime-se dos objetos de risco e pressione **ESPAÇO** para interagir

## Controles

- **W, A, S, D**: Movimento (frente, esquerda, trás, direita)
- **Mouse**: Olhar ao redor (primeira pessoa)
- **ESPAÇO**: Interagir com objetos de risco quando próximo

## Objetivo

Percorra a casa e encontre 4 situações de risco elétrico:

1. **Cozinha**: Régua de tomada na poça de água
2. **Sala**: Cabo elétrico descascado atrás do sofá
3. **Quarto**: Tomada sobrecarregada
4. **Sala**: Lâmpada piscando com cheiro de queimado

Para cada situação, escolha a ação correta. O jogo não pune erros - sempre explica a solução correta.

## Requisitos

- Navegador moderno com suporte a WebGL
- Conexão com internet (para carregar Three.js via CDN)

## Estrutura de Arquivos

- `index.html`: Estrutura principal do jogo
- `game.js`: Lógica do jogo, controles e mecânicas
- `styles.css`: Estilos visuais e interface

