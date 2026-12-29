import { Truck, ShieldCheck, RefreshCw, Headphones, CreditCard } from "lucide-react";

const items = [
 {icon:Truck,title:"Kargo Seçenekleri",desc:"Ücreti sepetinizde görün"},
 {icon:ShieldCheck,title:"Güvenli Alışveriş",desc:"Size ait hesap ve sipariş"},
 {icon:RefreshCw,title:"İade Bilgileri",desc:"Koşulları politikalarımızda"},
 {icon:Headphones,title:"Canlı Destek",desc:"Sorularınız için bize yazın"},
 {icon:CreditCard,title:"Ödeme Seçenekleri",desc:"Nakit veya havale"},
];

const TrustStrip = () => {
  return (
    <section className="bg-card border-y border-border">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {items.map((it, i) => (
            <div
              key={i}
              className="flex items-center gap-3 group hover:bg-muted/40 rounded-lg p-2 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <it.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{it.title}</div>
                <div className="text-xs text-muted-foreground truncate">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustStrip;
