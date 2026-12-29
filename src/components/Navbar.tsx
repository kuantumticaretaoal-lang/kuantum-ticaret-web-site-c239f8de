import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ShoppingCart, Bell, Heart } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { signOut } from "@/lib/auth";
import { getCartItems, getSessionId } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { useTranslations } from "@/hooks/use-translations";
import NavbarMobileMenu from "@/components/navbar/NavbarMobileMenu";
import NavbarDesktopLinks from "@/components/navbar/NavbarDesktopLinks";
import NavbarUserMenu from "@/components/navbar/NavbarUserMenu";
import CartDrawer from "@/components/CartDrawer";
import { CART_CHANGED_EVENT, CART_MERGE_ERROR_EVENT } from "@/lib/guest-cart";

const Navbar = () => {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslations();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => checkAdminStatus(session.user.id), 0);
        setTimeout(loadUnreadCount, 0);
      } else {
        setIsAdmin(false);
        setUnreadCount(0);
      }
      setTimeout(loadCartCount, 0);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => checkAdminStatus(session.user.id), 0);
        setTimeout(loadUnreadCount, 0);
      }
    });

    loadCartCount();
    const mergeError = () => toast({ variant: "destructive", title: "Misafir sepetiniz korunuyor", description: "Ürünler hesabınıza aktarılamadı. Yeniden giriş yaparak tekrar deneyebilirsiniz." });
    window.addEventListener(CART_CHANGED_EVENT, loadCartCount);
    window.addEventListener(CART_MERGE_ERROR_EVENT, mergeError);

    const cartChannel = supabase
      .channel("navbar-cart-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "cart" }, async (payload) => {
        const { data: { user } } = await supabase.auth.getUser();
        const sessionId = getSessionId();
        if (
          (user && (payload.new as any)?.user_id === user.id) ||
          (!user && (payload.new as any)?.session_id === sessionId) ||
          (payload.old as any)?.user_id === user?.id ||
          (payload.old as any)?.session_id === sessionId
        ) {
          setTimeout(loadCartCount, 0);
        }
      })
      .subscribe();

    const notificationsChannel = supabase
      .channel("navbar-notifications-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, async (payload) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const newUserId = (payload.new as any)?.user_id;
        const oldUserId = (payload.old as any)?.user_id;
        if (newUserId === user.id || oldUserId === user.id) {
          setTimeout(loadUnreadCount, 0);
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
      window.removeEventListener(CART_CHANGED_EVENT, loadCartCount);
      window.removeEventListener(CART_MERGE_ERROR_EVENT, mergeError);
      supabase.removeChannel(cartChannel);
      supabase.removeChannel(notificationsChannel);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const checkAdminStatus = async (userId: string) => {
    const { data } = await (supabase as any)
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    setIsAdmin(!!data);
  };

  const loadCartCount = async () => {
    const items = await getCartItems();
    const total = items.reduce((sum: number, item: any) => sum + item.quantity, 0);
    setCartCount(total);
  };

  const loadUnreadCount = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setUnreadCount(0); return; }
    const { data } = await (supabase as any)
      .from("notifications")
      .select("id")
      .eq("user_id", user.id)
      .eq("read", false);
    setUnreadCount(data?.length || 0);
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({ variant: "destructive", title: t("common.error", "Hata"), description: t("auth.logout_error", "Çıkış yapılırken bir hata oluştu") });
    } else {
      toast({ title: t("auth.logout_success", "Çıkış Başarılı"), description: t("auth.goodbye", "Görüşmek üzere!") });
      navigate("/");
    }
  };

  return (
    <nav className={`bg-card text-card-foreground border-b border-border sticky top-0 z-50 transition-all duration-300 ${scrolled ? "py-2 shadow-2xl backdrop-blur supports-[backdrop-filter]:bg-card/95" : "py-4 shadow-lg"}`}>
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
          <NavbarMobileMenu
            user={user}
            isAdmin={isAdmin}
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            handleSignOut={handleSignOut}
            t={t}
          />

          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.jpg" alt="Kuantum Ticaret" width={50} height={40} className="h-10 w-auto bg-white p-1 rounded" />
            <span className="font-bold text-lg hidden sm:block">KUANTUM TİCARET</span>
          </Link>

          <div className="order-last w-full md:order-none md:w-auto md:flex-1 md:max-w-xl md:mx-4">
            <div className="relative">
              <Input
                id="navbar-search-input"
                placeholder={t("common.search", "Ürün ara...")}
                className="bg-muted/50 text-foreground border-border pr-10 h-11"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const q = (e.target as HTMLInputElement).value.trim();
                    navigate(q ? `/products?query=${encodeURIComponent(q)}` : '/products');
                  }
                }}
              />
              <Search
                role="button" tabIndex={0} aria-label="Ara" onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){const input=document.getElementById("navbar-search-input") as HTMLInputElement; navigate(input?.value.trim()?`/products?query=${encodeURIComponent(input.value.trim())}`:"/products");}}}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => {
                  const input = document.getElementById('navbar-search-input') as HTMLInputElement;
                  const q = input?.value.trim();
                  navigate(q ? `/products?query=${encodeURIComponent(q)}` : '/products');
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <NavbarDesktopLinks t={t} />
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label={t("nav.favorites", "Favorilerim")} className="relative text-foreground hover:text-primary hover:bg-muted" onClick={() => navigate("/favorites")}>
              <Heart className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" aria-label={t("nav.cart", "Sepet")} className="relative text-foreground hover:text-primary hover:bg-muted transition-transform hover:scale-110" onClick={() => setCartOpen(true)}>
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-secondary animate-scale-in">
                  {cartCount}
                </Badge>
              )}
            </Button>
            <Button variant="ghost" size="icon" aria-label={t("nav.notifications", "Bildirimler")} className="relative text-foreground hover:text-primary hover:bg-muted" onClick={() => navigate("/notifications")}>
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-secondary">
                  {unreadCount}
                </Badge>
              )}
            </Button>
            <NavbarUserMenu user={user} isAdmin={isAdmin} handleSignOut={handleSignOut} t={t} />
          </div>
        </div>
      </div>
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </nav>
  );
};

export default Navbar;
