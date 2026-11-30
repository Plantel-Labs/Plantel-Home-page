# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## SEO e edição de conteúdo

Edite [os dados de SEO no GitHub](https://github.com/Plantel-Labs/Plantel-Home-page/edit/main/src/data/seo.json) com uma conta que tenha permissão no repositório. Esse arquivo centraliza os títulos, as descrições, os rótulos das páginas e os dados da organização.

Com Node.js 24, rode npm ci e npm run build. O build gera o HTML completo por rota, o JSON-LD e o sitemap em dist/. O GitHub Actions publica a saída na Hostinger quando a alteração entra em main.
