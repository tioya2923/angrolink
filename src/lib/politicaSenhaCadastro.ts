// Politica pura: nunca aplicada ao login ou retroativamente a credenciais.
export function validarSenha(senha: string, confirmarSenha: string) {
  if (senha !== confirmarSenha) return 'As senhas não coincidem.';
  if (!/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(senha)) return 'A senha deve ter pelo menos 6 caracteres e incluir letras e números.';
  return null;
}
export function validarSenhaPrivada(senha: string, confirmarSenha: string) {
  const erro = validarSenha(senha, confirmarSenha);
  if (senha !== confirmarSenha) return erro;
  return erro || senha.length < 8 ? 'A nova senha deve ter pelo menos 8 caracteres e incluir letras e números.' : null;
}
