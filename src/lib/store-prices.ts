import { supabase } from '@/integrations/supabase/client';
export const PRICES_CHANGED = 'kuantum:prices-changed';
export async function hydratePrices<T extends { id: string; price?: unknown; discounted_price?: unknown }>(products: T[]): Promise<T[]> {
  if (!products.length) return products;
  const prices = new Map<string, number>();
  for (let i=0;i<products.length;i+=500) {
    const {data,error} = await supabase.rpc('product_prices',{p_ids:products.slice(i,i+500).map(p=>p.id)});
    if(error) throw error;
    for(const p of data || []) prices.set(p.id, Number(p.effective_price));
  }
  return products.map(p=>({...p, discounted_price: prices.has(p.id) && prices.get(p.id)! < Number(p.price) ? prices.get(p.id) : null}));
}
