## Diagnóstico
- Alias "@" aponta para `./src` e não existe pasta `src` (vite.config.ts:15, tsconfig.json:7; index.html:22 aponta `/src/main.tsx`).
- Imports quebrados para componentes UI: `Toolbar.tsx` usa `./ui/button`; `BrushSettings.tsx` e `ColorPicker.tsx` usam `./ui/label`/`./ui/slider`; os arquivos `button.tsx`, `input.tsx`, `label.tsx`, `slider.tsx`, `tooltip.tsx`, `toaster.tsx` não estão presentes.
- Duplicidade/uso incorreto do Toaster: App importa `Toaster` de `@/components/ui/toaster` e `Toaster as Sonner` de `@/components/ui/sonner` (App.tsx:1–3). A base do projeto já usa a lib `sonner` diretamente em `PaintCanvas.tsx:7`.
- Import incorreto do `PaintCanvas` na página (pages/index.tsx:1) – o arquivo está em `components/ui/PaintCanvas.tsx`.
- Supabase client ausente: `AIImageGenerator.tsx` importa `@/integrations/supabase/client`, mas esta pasta/arquivo não existe.
- Tailwind aponta conteúdo para `./src/**/*` (tailwind.config.ts:5) e o `components.json` referencia `src/index.css`, porém `index.css` está na raiz.

## Correções de Código
- Atualizar alias e paths para apontar à raiz:
  - `vite.config.ts`: alias `"@"` → `path.resolve(__dirname, ".")`.
  - `tsconfig.json` e `tsconfig.app.json`: `paths` `"@/*"` → `["./*"]`; `include` → raiz (por ex. `"**/*"`).
  - `index.html`: ajustar script para `"/main.tsx"`.
- Corrigir imports quebrados/rotas:
  - `pages/index.tsx:1` → `import { PaintCanvas } from "@/components/ui/PaintCanvas"`.
  - `Toolbar.tsx:1` → `import { Button } from "@/components/ui/button"`.
  - `BrushSettings.tsx:1` → `import { Label } from "@/components/ui/label"`; `BrushSettings.tsx:2` → `import { Slider } from "@/components/ui/slider"`.
  - `ColorPicker.tsx:1` → `import { Label } from "@/components/ui/label"`.
  - `App.tsx`: usar apenas `Toaster` da lib `sonner` e `TooltipProvider` de `@radix-ui/react-tooltip`; remover `@/components/ui/toaster` e `@/components/ui/sonner`.
- Adicionar componentes UI mínimos (estilo shadcn) em `components/ui/`:
  - `button.tsx`: componente básico com variantes `default`/`outline` e `size="icon"`.
  - `input.tsx`: input estilizado.
  - `label.tsx`: wrapper de `<label>` com classes.
  - `slider.tsx`: wrapper do `@radix-ui/react-slider` com classes.
  - `tooltip.tsx`: exportar `TooltipProvider` (re-export de `@radix-ui/react-tooltip`).
  - `toaster.tsx`: exportar `Toaster` que usa `sonner` com tema.
  - `toast.tsx`: somente tipos `ToastProps` e `ToastActionElement` para satisfazer `hooks/use-toast.ts`.
- Criar Supabase client em `integrations/supabase/client.ts` usando `createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)`.

## Dependências e Setup
- Instalar dependências: `npm install` (Node 18+). As libs necessárias já estão listadas em `package.json` (react, vite, tailwind, radix, sonner, fabric, react-router-dom, etc.).
- Verificar se `@radix-ui/react-slider` e `@radix-ui/react-tooltip` estão presentes (já estão via Radix pacotes listados).
- Ajustar o Tailwind se necessário: manter `content` incluindo `./components/**/*` e `./pages/**/*`; o `index.css` já está referenciado em `main.tsx`.

## Supabase (Função de IA)
- A função `generate-image` está em `supabase/functions/index.ts`. Para funcionar em produção/local:
  - Configurar `LOVABLE_API_KEY` como segredo no projeto Supabase.
  - Deploy da função: `supabase functions deploy generate-image` e `supabase functions secrets set LOVABLE_API_KEY=...`.
  - Confirmar `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no `.env` (já presentes).

## Verificação
- Rodar `npm run dev` e abrir `http://localhost:8080`.
- Testar:
  - Desenho, borracha, sombreamento, zoom, limpar, desfazer, salvar em `PaintCanvas.tsx`.
  - Toasts via `sonner` (ex.: ao limpar/salvar).
  - Gerar imagem via IA: inserir prompt e verificar inclusão no canvas.
- Corrigir eventuais avisos de TypeScript/ESLint após build dev.

## Entregáveis
- Código ajustado com estrutura consistente (alias, imports, UI mínimos, Supabase client).
- Projeto inicia em modo dev sem erros, com canvas funcional e geração de imagens via função Supabase.