/**
 * Obrigatoriedade do App Check nas funções chamáveis. Desligada por padrão: os apps nativos ainda não
 * enviam token (precisam de Play Integrity / App Attest). Ligue com ENFORCE_APP_CHECK=true no
 * functions/.env.<PROJETO> quando todos os clientes enviarem o token.
 */
export const APP_CHECK = { enforceAppCheck: process.env.ENFORCE_APP_CHECK === 'true' } as const;
