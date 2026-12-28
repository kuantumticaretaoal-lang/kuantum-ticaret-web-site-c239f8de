import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { blogSlug } from '@/lib/store-rules';
import { logAdminActivity } from '@/lib/admin-logger';
const blank={title:'',slug:'',content:'',excerpt:'',cover_image_url:'',meta_title:'',meta_description:'',tags:'',is_published:false};
export function AdminBlog() {
 const [form,setForm]=useState(blank),[open,setOpen]=useState(false),[editing,setEditing]=useState<string|null>(null);
 const qc=useQueryClient(),{toast}=useToast();
 const posts=useQuery({queryKey:['admin-blog'],queryFn:async()=>{const {data,error}=await supabase.from('blog_posts').select('*').order('created_at',{ascending:false}).order('id').limit(100);if(error)throw error;return data;}});
 const mutate=useMutation({mutationFn:async({action,id}:{action:string;id?:string})=>{
  if(action==='save'){
   if(!form.title.trim()||!blogSlug(form.slug))throw Error('Başlık ve geçerli bağlantı adı gerekli.');
   if(form.cover_image_url && !/^https?:\/\//i.test(form.cover_image_url))throw Error('Kapak görseli için geçerli bir http veya https adresi girin.');
   const payload={...form,title:form.title.trim(),slug:blogSlug(form.slug),tags:form.tags.split(',').map(t=>t.trim()).filter(Boolean),published_at:form.is_published?new Date().toISOString():null,updated_at:new Date().toISOString()};
   const result=editing?await supabase.from('blog_posts').update(payload).eq('id',editing).select('id').single():await supabase.from('blog_posts').insert(payload).select('id').single();
   if(result.error)throw Error(result.error.code==='23505'?'Bu bağlantı adı kullanılıyor. Başka bir ad seçin.':result.error.message);
   await logAdminActivity(editing?'blog_update':'blog_create',`Blog yazısı: ${form.title}`,'blog_posts',result.data.id);
  }else{const {error}=await supabase.from('blog_posts').delete().eq('id',id!);if(error)throw error;}
 },onSuccess:()=>{qc.invalidateQueries({queryKey:['admin-blog']});qc.invalidateQueries({queryKey:['blog']});setOpen(false);toast({title:'İşlem tamamlandı'});},onError:(e:Error)=>toast({variant:'destructive',title:'Kaydedilemedi',description:e.message})});
 return <section className="space-y-4"><div className="flex justify-between gap-3"><h2 className="text-2xl font-bold">Blog Yazıları</h2><Button onClick={()=>{setEditing(null);setForm(blank);setOpen(true);}}>Yeni Yazı</Button></div>{posts.isLoading?<p>Yükleniyor…</p>:posts.isError?<div role="alert">Yazılar yüklenemedi. <Button onClick={()=>posts.refetch()}>Tekrar Dene</Button></div>:posts.data?.length===0?<p className="rounded-xl border p-8 text-muted-foreground">Henüz blog yazısı yok. İlk yazınızı ekleyin.</p>:posts.data?.map(p=><article key={p.id} className="flex flex-wrap justify-between gap-3 rounded-xl border bg-card p-4"><div><h3 className="font-semibold">{p.title}</h3><p className="text-sm text-muted-foreground">{p.is_published?'Yayında':'Taslak'} · /blog/{p.slug}</p></div><div className="flex gap-2"><Button variant="outline" onClick={()=>{setEditing(p.id);setForm({...p,tags:p.tags.join(', ')});setOpen(true);}}>Düzenle</Button><Button disabled={mutate.isPending} variant="destructive" onClick={()=>{if(confirm('Bu yazı silinsin mi?'))mutate.mutate({action:'delete',id:p.id});}}>Sil</Button></div></article>)}<Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-2xl max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{editing?'Blog Yazısını Düzenle':'Yeni Blog Yazısı'}</DialogTitle></DialogHeader><form className="space-y-3" onSubmit={e=>{e.preventDefault();mutate.mutate({action:'save'});}}>{(['title','slug','excerpt','cover_image_url','meta_title','meta_description','tags'] as const).map((key,i)=><div key={key}><Label htmlFor={`blog-${key}`}>{['Başlık','Bağlantı adı','Özet','Kapak Görseli URL','SEO Başlık','SEO Açıklama','Etiketler'][i]}</Label><Input id={`blog-${key}`} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value,...(key==='title'&&!editing?{slug:blogSlug(e.target.value)}:{})})}/></div>)}<Label htmlFor="blog-content">İçerik</Label><Textarea id="blog-content" rows={8} value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/><div className="flex items-center gap-3"><Switch id="blog-publish" checked={form.is_published} onCheckedChange={v=>setForm({...form,is_published:v})}/><Label htmlFor="blog-publish">Yayınla</Label></div><Button className="w-full" disabled={mutate.isPending}>{mutate.isPending?'Kaydediliyor…':'Kaydet'}</Button></form></DialogContent></Dialog></section>;
}
