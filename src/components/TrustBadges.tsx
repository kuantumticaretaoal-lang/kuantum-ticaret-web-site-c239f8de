import { ShieldCheck, RefreshCw, Truck, Lock, Award, Headphones } from "lucide-react";

const BADGES = [
  {
    icon: ShieldCheck,
    title: "Güvenli Alışveriş",
    desc: "Hesabınıza ait siparişler",
  },
  {
    icon: RefreshCw,
    title: "İade Koşulları",
    desc: "Politikalardan inceleyin",
  },
  {
    icon: Truck,
    title: "Hızlı Kargo",
    desc: "Firmanızı sepetinizde seçin",
  },
  {
    icon: Lock,
    title: "Gizlilik Tercihleri",
    desc: "Tercihlerinizi yönetin",
  },
  {
    icon: Award,
    title: "Kalite Garantisi",
    desc: "Titizlikle seçilmiş ürünler",
  },
  {
    icon: Headphones,
    title: "Canlı Destek",
    desc: "Sorularınızı bize iletin",
  },
];

const TrustBadges = () => {
  return (
    <section className="py-12 border-y bg-background" aria-label="Güvence rozetleri">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {BADGES.map((b, i) => {
            const Icon = b.icon;
            return (
              <div
                key={i}
                className="flex flex-col items-center text-center gap-2 p-4 rounded-xl hover:bg-muted/40 transition-colors"
              >
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{b.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
