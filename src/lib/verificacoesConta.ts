import { supabase } from '@/services/supabase';
import { normalizarTelefone } from './identificadorLogin.mjs';
export { normalizarTelefone, gerarEmailInterno, normalizarIdentificadorLogin } from './identificadorLogin.mjs';

export function telefoneCompleto(
  telefone: string,
  indicativo: string = '244'
) {
  return `+${indicativo}${normalizarTelefone(telefone)}`;
}

export function normalizarEmail(
  email?: string | null
) {
  return email
    ?.trim()
    .toLowerCase() || null;
}

export async function verificarDuplicados(
  telefone: string,
  indicativo: string = '244',
  email?: string | null
) {

  const telefoneFormatado =
    telefoneCompleto(telefone, indicativo);

  const emailNormalizado =
    normalizarEmail(email);

  const { data, error } = await supabase.rpc(
    import.meta.env.MODE === 'admissao-local'
      ? 'verificar_disponibilidade_admissao'
      : 'verificar_disponibilidade_cadastro',
    {
      p_telefone: telefoneFormatado,
      p_email: emailNormalizado ?? undefined,
    },
  );

  if (error) {
    throw new Error('Não foi possível verificar a disponibilidade dos dados de cadastro.');
  }

  const resultado = data?.[0];

  return {
    telefoneExiste: resultado?.telefone_existe === true,
    emailExiste: resultado?.email_existe === true,
  };

}
