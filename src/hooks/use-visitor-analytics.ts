import {useEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {supabase} from '@/integrations/supabase/client';
import {canTrack,onConsentChange} from '@/lib/consent';
export function useVisitorAnalytics(){
 const {pathname}=useLocation();
 useEffect(()=>{
  let disposed=false,started=false,id:string|null=null;let start=Date.now();
  const finish=()=>{const visit=id;id=null;if(visit)void supabase.from('visitor_analytics').update({left_at:new Date().toISOString(),duration:Math.min(21600,Math.round((Date.now()-start)/1000))}).eq('id',visit);};
  const begin=async()=>{
   if(disposed||started||!await canTrack('analytics'))return;
   started=true;const {data:{user}}=await supabase.auth.getUser();if(disposed)return;start=Date.now();
   const host=location.hostname;const source=host==='kuantum-ticaret-web-site.lovable.app'?'published':'preview';
   if(user){const {data,error}=await supabase.from('visitor_analytics').insert({page_path:pathname,user_id:user.id,source}).select('id').single();if(!error&&data){id=data.id;if(disposed)finish();}}
   else await supabase.from('visitor_analytics').insert({page_path:pathname,user_id:null,source});
  };
  void begin();const consent=onConsentChange(()=>{void begin();});const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{setTimeout(()=>{if(!disposed){finish();started=false;void begin();}},0);});
  window.addEventListener('pagehide',finish);
  return()=>{disposed=true;finish();consent();subscription.unsubscribe();window.removeEventListener('pagehide',finish);};
 },[pathname]);
}
