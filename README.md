# PDF Genius — AI Text Editor

Editor de PDF no navegador que permite selecionar, editar e reescrever textos diretamente em documentos PDF com o auxílio da **Gemini AI**.

---

## Sobre o Projeto

O **PDF Genius** carrega documentos PDF diretamente no navegador, identifica blocos de texto clicáveis em cada página e permite editar o conteúdo manualmente ou usando inteligência artificial (correção gramatical, tom profissional, resumo ou instruções personalizadas), exportando o resultado final em um novo arquivo PDF.

---

## Principais Recursos

- **Visualização e edição no navegador:** Carregue qualquer PDF localmente sem precisar enviar o arquivo para servidores externos.
- **Edição direta por blocos:** Clique em qualquer bloco de texto da página para editar seu conteúdo com barra de ferramentas flutuante.
- **Assistente com Gemini AI:**
  - Corrigir gramática e ortografia
  - Tornar o texto mais profissional
  - Resumir trechos longos
  - Reescrever com instruções personalizadas
- **Controles de visualização:** Ajuste de zoom (`Zoom In` / `Zoom Out`) e navegação por páginas.
- **Exportação em PDF:** Gere e baixe o documento atualizado diretamente pelo navegador com `jsPDF`.

---

## Stack Utilizada

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Manipulação de PDF:** `pdf.js` (renderização e extração de texto) e `jsPDF` (exportação)
- **Inteligência Artificial:** Google Gemini API (`@google/genai`)

---

## Como Rodar Localmente

### Pré-requisitos
- **Node.js** (LTS)

### Passo a passo

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure a variável de ambiente `GEMINI_API_KEY` no arquivo `.env.local` na raiz do projeto:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   ```

3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

### Build de Produção

```bash
npm run build
npm run preview
```
