import { beforeEach, expect, it, vi } from 'vitest';
const m=vi.hoisted(()=>({globalUser:vi.fn(),globalStorage:vi.fn(),globalFrom:vi.fn()}));
vi.mock('@/services/supabase',()=>({supabase:{auth:{getUser:m.globalUser},storage:{from:m.globalStorage},from:m.globalFrom},BUCKET_VENDEDORES:'vendedores',BUCKET_PRODUTOS:'produtos'}));
import { submeterDocumentosVendedor } from '@/services/documentosVendedor';
import { uploadImagemVendedor } from '@/services/api';
const user={id:'11111111-1111-4111-8111-111111111111'};
beforeEach(()=>vi.resetAllMocks());
function fixture(){
  const upload=vi.fn().mockResolvedValue({error:null});
  const select=vi.fn().mockResolvedValue({data:[],error:null});const insert=vi.fn((_registos: Array<{estado:string}>)=>({select}));
  const storageFrom=vi.fn(()=>({upload}));const from=vi.fn(()=>({insert}));
  const exigir=vi.fn().mockResolvedValue({user});const cliente={storage:{from:storageFrom},from} as any;
  const image=new File(['synthetic'], 'test.png',{type:'image/png'});
  const docs=[{tipo_documento:'bi' as const,valores:{numero:'SINTETICO'},frente:image,verso:image}];
  return {upload,insert,storageFrom,from,exigir,cliente,docs,run:()=>submeterDocumentosVendedor('seller-fixture',docs,{cliente,exigir})};
}
it('revalida antes de cada upload e do INSERT e usa apenas o cliente privado',async()=>{
  const x=fixture();await x.run();expect(x.exigir).toHaveBeenCalledTimes(4);expect(x.upload).toHaveBeenCalledTimes(2);
  expect(x.storageFrom).toHaveBeenCalledWith('documentos-vendedores');expect(x.upload.mock.calls[0][0]).toMatch(new RegExp('^'+user.id+'/seller-fixture/'));
  expect(x.upload.mock.calls[0][2]).toMatchObject({upsert:false});expect(x.insert.mock.calls[0][0][0].estado).toBe('pendente');
  expect(m.globalUser).not.toHaveBeenCalled();expect(m.globalStorage).not.toHaveBeenCalled();expect(m.globalFrom).not.toHaveBeenCalled();
});
it('identidade divergente antes do primeiro upload impede qualquer escrita',async()=>{
  const x=fixture();x.exigir.mockResolvedValueOnce({user}).mockResolvedValueOnce({user:{id:'other'}});
  await expect(x.run()).rejects.toThrow(/identidade/);expect(x.upload).not.toHaveBeenCalled();expect(x.insert).not.toHaveBeenCalled();
});
it('sessão perdida antes do INSERT não persiste metadados documentais',async()=>{
  const x=fixture();x.exigir.mockResolvedValueOnce({user}).mockResolvedValueOnce({user}).mockResolvedValueOnce({user}).mockRejectedValue(new Error('SESSAO_EXPIRADA'));
  await expect(x.run()).rejects.toThrow('SESSAO_EXPIRADA');expect(x.upload).toHaveBeenCalledTimes(2);expect(x.insert).not.toHaveBeenCalled();
});
it('validação documental recusa formatos inválidos antes de qualquer upload',async()=>{
  const x=fixture();x.docs[0].frente=new File(['synthetic'],'test.pdf',{type:'application/pdf'});
  await expect(x.run()).rejects.toThrow(/JPG/);expect(x.exigir).not.toHaveBeenCalled();expect(x.upload).not.toHaveBeenCalled();
});
it('fotografia opcional usa o UUID Auth e o cliente privado, não a sessão global',async()=>{
  const upload=vi.fn().mockResolvedValue({error:null}),getPublicUrl=vi.fn(()=>({data:{publicUrl:'http://fixture.invalid/synthetic.png'}}));
  const cliente={auth:{getUser:vi.fn().mockResolvedValue({data:{user},error:null})},storage:{from:vi.fn(()=>({upload,getPublicUrl}))}} as any;
  const exigir=vi.fn().mockResolvedValue({user});
  await expect(uploadImagemVendedor(new File(['synthetic'],'test.png',{type:'image/png'}),cliente,exigir)).resolves.toBe('http://fixture.invalid/synthetic.png');
  expect(upload.mock.calls[0][0]).toMatch(new RegExp('^'+user.id+'/perfil-'));expect(exigir).toHaveBeenCalledOnce();expect(m.globalUser).not.toHaveBeenCalled();expect(m.globalStorage).not.toHaveBeenCalled();
});
it('troca de UUID antes do upload da fotografia impede a escrita',async()=>{
  const upload=vi.fn();const cliente={auth:{getUser:vi.fn().mockResolvedValue({data:{user},error:null})},storage:{from:()=>({upload})}} as any;
  await expect(uploadImagemVendedor(new File(['synthetic'],'test.png',{type:'image/png'}),cliente,async()=>({user:{id:'other'}}))).rejects.toThrow(/identidade/);expect(upload).not.toHaveBeenCalled();
});
it('uploader mantém o cliente global por omissão para consumidores existentes',async()=>{
  const upload=vi.fn().mockResolvedValue({error:null});m.globalUser.mockResolvedValue({data:{user},error:null});m.globalStorage.mockReturnValue({upload,getPublicUrl:()=>({data:{publicUrl:'http://fixture.invalid/synthetic.png'}})});
  await uploadImagemVendedor(new File(['synthetic'],'test.png',{type:'image/png'}));expect(m.globalUser).toHaveBeenCalledOnce();expect(m.globalStorage).toHaveBeenCalledWith('vendedores');expect(upload).toHaveBeenCalledOnce();
});
