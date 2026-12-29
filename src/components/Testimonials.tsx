import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Star, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const Testimonials = () => {
  const {data}=useQuery({queryKey:["home-reviews"],queryFn:async()=>{const {data,error}=await supabase.from("product_reviews").select("id,rating,comment").not("comment","is",null).order("created_at",{ascending:false}).limit(4);if(error)throw error;return data;}});
  if(!data?.length) return null;
  return (
    <section className="py-16 bg-muted/30" aria-labelledby="testimonials-heading">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 id="testimonials-heading" className="text-3xl md:text-4xl font-bold mb-3">
            Müşterilerimiz Ne Diyor?
          </h2>
          <p className="text-muted-foreground">
            Mağazamızdaki gerçek ürün değerlendirmeleri.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {data.map((t, i) => (
            <Card key={i} className="relative hover:shadow-lg transition-shadow">
              <CardContent className="p-6 space-y-3">
                <Quote className="h-6 w-6 text-primary/40" aria-hidden />
                <div className="flex gap-0.5" aria-label={`${t.rating} yıldız`}>
                  {Array.from({ length: t.rating }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">"{t.comment}"</p>
                <div className="pt-2 border-t">
                  <p className="text-sm font-semibold">Müşteri değerlendirmesi</p>
                  <p className="text-xs text-muted-foreground">Doğrulanmış ürün değerlendirmesi</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
