import type { IncomingMessage, ServerResponse } from 'node:http'
import { parseGoogleInput, prepareGoogleAccount, productionDependencies, RegistrationError } from '../server/google-registration.js'

// Vercel parses JSON before invoking a Node function. The Vite adapter below
// passes the same shape so local development exercises the production handler.
export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.statusCode = 405
    res.end(JSON.stringify({ message: 'Método não permitido.' }))
    return
  }
  const origins = [process.env.APP_ORIGIN, process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
    process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`].filter(Boolean)
  if (!origins.includes(req.headers.origin) || req.headers['x-athen-google'] !== '1' ||
      !req.headers['content-type']?.startsWith('application/json')) {
    res.statusCode = 403
    res.end(JSON.stringify({ message: 'Origem não permitida.' }))
    return
  }
  try {
    const input = parseGoogleInput(req.body)
    const result = await prepareGoogleAccount(input, productionDependencies())
    res.statusCode = 200
    res.end(JSON.stringify(result))
  } catch (error) {
    res.statusCode = error instanceof RegistrationError ? error.status : 503
    res.end(JSON.stringify({ message: error instanceof RegistrationError ? error.message : 'Cadastro Google indisponível. Tente novamente.' }))
  }
}
