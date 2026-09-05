const USER_FRIENDLY_ERRORS: Record<string, string> = {
  'auth/invalid-email': 'Hmm, esse email não parece correto. Pode verificar?',
  'auth/network-request-failed': 'Parece que você está sem conexão. Verifique sua internet.',
  'auth/too-many-requests': 'Muitas tentativas. Por segurança, aguarde um momento.',
  'auth/wrong-password': 'Senha incorreta. Que tal recuperar sua senha?',
  'auth/user-not-found': 'Não encontramos essa conta. Que tal criar uma?',
  'auth/invalid-credential': 'Email ou senha não conferem. Tente novamente.',
  'auth/email-already-in-use': 'Esse email já tem uma conta. Vamos fazer login?',
  'auth/weak-password': 'Senha muito fraca. Use 8+ caracteres com letras e números.',
  'native/google-token-missing': 'Não conseguimos conectar com Google. Tente novamente.',
  'auth/popup-blocked': 'O navegador bloqueou o login. Permita popups e tente de novo.',
  'auth/popup-closed-by-user': 'Login cancelado. Pode tentar novamente quando quiser.',
  'auth/cancelled-popup-request': 'Login interrompido. Vamos tentar de novo?',
  'auth/operation-not-supported-in-this-environment': 'Seu navegador não suporta esse tipo de login.',
  'auth/unauthorized-domain': 'Este domínio não está autorizado. Entre em contato com suporte.',
  'auth/operation-not-allowed': 'Login com Google está desabilitado temporariamente.',
};

export const getAuthErrorMessage = (err: unknown) => {
  const code = (err as { code?: string })?.code;
  if (!code) return 'Algo deu errado. Tente novamente ou entre em contato.';
  return USER_FRIENDLY_ERRORS[code] || 'Ops, algo deu errado. Tente novamente.';
};
