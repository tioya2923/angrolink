import { describe, expect, it } from 'vitest';
import { validarSenha, validarSenhaPrivada } from '@/lib/politicaSenhaCadastro';
describe('politica de novas identidades privadas, sem alterar login historico', () => {
  it.each(['Abcd12', 'Abcde12'])('recusa %s na criação privada, mantendo contrato legado', senha => {
    expect(validarSenhaPrivada(senha, senha)).toMatch(/8 caracteres/);
    expect(validarSenha(senha, senha)).toBeNull();
  });
  it.each(['Abcdef12', 'Abcdefgh1234'])('aceita oito ou mais caracteres: %s', senha => {
    expect(validarSenhaPrivada(senha, senha)).toBeNull();
  });
  it.each(['abcdefgh', '12345678'])('mantém requisito de letras e números: %s', senha => {
    expect(validarSenhaPrivada(senha, senha)).not.toBeNull();
  });
  it('mantém confirmação divergente', () => expect(validarSenhaPrivada('Abcdef12', 'diferente')).toMatch(/coincidem/));
});
