import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PRICES_CHANGED } from '@/lib/store-prices';
export function usePriceBoundaries() {
 useEffect(()=>{
  let disposed=false, timer:ReturnType<typeof setTimeout>;
  const schedule=async()=>{
   const {data}=await supabase.from('scheduled_discounts').select('starts_at,ends_at').eq('is_active',true);
   if(disposed) return;
   const now=Date.now();
   const next=(data||[]).flatMap(d=>[Date.parse(d.starts_at),Date.parse(d.ends_at)]).filter(t=>t>now).sort((a,b)=>a-b)[0];
   if(next) timer=setTimeout(()=>{window.dispatchEvent(new Event(PRICES_CHANGED)); void schedule();},Math.min(next-now+50,2147483647));
  };
  const refresh=()=>{clearTimeout(timer); window.dispatchEvent(new Event(PRICES_CHANGED)); void schedule();};
  void schedule(); window.addEventListener('focus',refresh);
  return()=>{disposed=true;clearTimeout(timer);window.removeEventListener('focus',refresh);};
 },[]);
}
