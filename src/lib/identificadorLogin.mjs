// Regras existentes, partilhadas sem cliente Supabase, ambiente ou efeitos.
export function normalizarTelefone(telefone) {
  return telefone.replace(/\D/g, '');
}
/** Identificador Auth, nunca um contacto comercial ou email sintetico. */
export function normalizarTelefoneAuth(telefone, indicativo = '244') {
  if (!/^\+?[\d\s().-]+$/.test(telefone.trim()) || !/^\d{1,4}$/.test(indicativo)) throw new Error('Número de telefone inválido.');
  const numero = normalizarTelefone(telefone);
  const completo = telefone.trim().startsWith('+') || numero.startsWith(indicativo) && numero.length > 9
    ? numero : indicativo + numero;
  const nacional = completo.startsWith('244') ? completo.slice(3) : completo.slice(indicativo.length);
  if (!/^[1-9]\d{7,14}$/.test(completo) || completo.startsWith('244') && !/^9\d{8}$/.test(nacional)
    || /^(\d)\1+$/.test(nacional) || ['123456789', '987654321', '123123123', '111222333'].includes(nacional)) throw new Error('Número de telefone inválido.');
  return '+' + completo;
}
export function gerarEmailInterno(telefone, indicativo) {
  if (indicativo) {
    return `${normalizarTelefone(indicativo)}${normalizarTelefone(telefone)}@telefone.angrolink`;
  }
  let numero = normalizarTelefone(telefone);
  if (numero.length === 9) numero = `244${numero}`;
  return `${numero}@telefone.angrolink`;
}
export function normalizarIdentificadorLogin(identificador) {
  let valor = identificador.trim().toLowerCase();
  valor = valor.replace(/\s+/g, '');
  if (valor.startsWith('+')) valor = valor.substring(1);
  if (valor.startsWith('244') && valor.length === 12) valor = valor.substring(3);
  return valor;
}
