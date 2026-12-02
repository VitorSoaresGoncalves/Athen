import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import googleAuthHandler from './api/google-auth.js'

function localGoogleApi(): Plugin {
  return {
    name: 'local-google-api',
    configureServer(server) {
      server.middlewares.use('/api/google-auth', async (req, res) => {
        let body = ''
        try {
          for await (const chunk of req) {
            body += chunk.toString()
            if (body.length > 16384) { res.statusCode = 413; res.end(); return }
          }
          await googleAuthHandler(Object.assign(req, { body: body ? JSON.parse(body) : null }), res)
        } catch { res.statusCode = 400; res.end(JSON.stringify({ message: 'Pedido inválido.' })) }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const name of ['SUPABASE_URL', 'VITE_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'VITE_GOOGLE_CLIENT_ID', 'APP_ORIGIN']) {
    if (!process.env[name] && env[name]) process.env[name] = env[name]
  }
  return { plugins: [react(), tailwindcss(), localGoogleApi()] }
})
