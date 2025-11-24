# Guia de Deploy no GitHub Pages

## 📋 Pré-requisitos

1. Repositório GitHub criado
2. Código commitado e enviado para o repositório

## 🚀 Passos para Deploy

### 1. Configurar GitHub Pages

1. Acesse seu repositório no GitHub
2. Vá em **Settings** (Configurações)
3. No menu lateral, clique em **Pages**
4. Em **Source**, selecione **GitHub Actions** (não "Deploy from a branch")
5. Salve as configurações

### 2. Fazer Push do Código

```bash
git add .
git commit -m "Preparar para deploy no GitHub Pages"
git push origin main
```

### 3. Verificar Deploy

1. Vá em **Actions** no seu repositório
2. Você verá o workflow "Deploy to GitHub Pages" rodando
3. Aguarde a conclusão (pode levar alguns minutos)
4. Quando concluído, acesse: `https://seu-usuario.github.io/HST/`

## 🔧 Troubleshooting

### O quiz não carrega

- Verifique se o build foi executado com sucesso nas Actions
- Confirme que a pasta `quiz/quiz-mastermind/dist/` existe
- Verifique os logs do workflow nas Actions

### Links quebrados

- Todos os links devem ser relativos (sem `/` no início)
- Exemplo: `game/index.html` e não `/game/index.html`

### Build falha

- Verifique se o Node.js está configurado corretamente no workflow
- Confirme que todas as dependências estão no `package.json`

## 📝 Estrutura Final

Após o deploy, a estrutura no GitHub Pages será:

```
/
├── index.html
├── styles.css
├── game/
│   ├── index.html
│   ├── game.js
│   └── styles.css
├── quiz/
│   └── quiz-mastermind/
│       └── dist/
│           ├── index.html
│           └── assets/
└── Prevenção_Riscos_Eletricos_Teoria.pdf
```

## ✅ Checklist

- [ ] Repositório criado no GitHub
- [ ] Código commitado e enviado
- [ ] GitHub Pages configurado para usar GitHub Actions
- [ ] Workflow executado com sucesso
- [ ] Site acessível em `https://seu-usuario.github.io/HST/`

