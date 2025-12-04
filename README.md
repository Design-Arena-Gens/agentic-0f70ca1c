## Test Command Center

An interactive dashboard for monitoring manual and automated test coverage. The landing page highlights execution stats, gives quick filters to drill into specific owners or statuses, and lets you capture fresh test cases without leaving the flow.

### Local development

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) to explore the interface.

### Available scripts

- `npm run dev` – start the development server
- `npm run build` – create an optimized production build
- `npm run start` – run the production build locally
- `npm run lint` – lint the codebase with ESLint

### Deployment

The project is optimized for Vercel. After a production build completes without errors, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-0f70ca1c
```
