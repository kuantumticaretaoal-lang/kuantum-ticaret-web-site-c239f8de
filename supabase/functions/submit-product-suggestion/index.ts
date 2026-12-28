import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { notifyOwner } from 'npm:@lovable.dev/email-js@0.12.0';
const schema=z.object({request_id:z.string().uuid(),display_name:z.string().trim().min(1).max(80),suggestion:z.string().trim().min(5).max(2000),trap:z.string().max(200).optional().default('')});
Deno.serve(async req=>{
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return reply({error:'Geçersiz işlem'},405);
 try{
 const parsed=schema.safeParse(await req.json());if(!parsed.success)return reply({error:'Adınızı ve en az 5 karakterlik önerinizi kontrol edin.'},400);
 const input=parsed.data;
 const client=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,''); let userId:string|null=null;
 if(token && token!==Deno.env.get('SUPABASE_ANON_KEY')){const {data,error}=await client.auth.getUser(token);if(error||!data.user)return reply({error:'Oturum doğrulanamadı'},401);userId=data.user.id;}
 const {data:existing,error:lookupError}=await client.from('product_suggestions').select('id,user_id,display_name,suggestion').eq('request_id',input.request_id).maybeSingle();if(lookupError)throw lookupError;
 let id=existing?.id;
 if(existing && (existing.user_id!==userId || existing.display_name!==input.display_name || existing.suggestion!==input.suggestion))return reply({error:'Gönderim kimliği kullanılıyor'},409);
 if(!id){const result=await client.from('product_suggestions').insert({request_id:input.request_id,user_id:userId,display_name:input.display_name,suggestion:input.suggestion}).select('id').single();if(result.error){if(result.error.code==='23505')return reply({error:'Gönderim işleniyor; yeniden deneyin.'},409);throw result.error;}id=result.data.id;}
 if(!input.trap){const result=await notifyOwner({subject:'Yeni ürün önerisi',text:`Ad: ${input.display_name}\nTür: ${userId?'Kayıtlı müşteri':'Misafir (beyan edilen ad)'}\n\n${input.suggestion}\n\nYönetim panelindeki Ürün Önerileri bölümünde kayıtlıdır.`},{apiKey:Deno.env.get('LOVABLE_API_KEY')!,idempotencyKey:`suggestion-${id}`});console.log('owner notification',JSON.stringify(result));}
 return reply({ok:true});
 }catch{ return reply({error:'Öneri gönderilemedi. Lütfen yeniden deneyin.'},500); }
});
