import { hydratePrices, PRICES_CHANGED } from "@/lib/store-prices";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useLocation } from "react-router-dom";
import { addToCart } from "@/lib/cart";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CampaignBanner } from "@/components/CampaignBanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Search, X, Filter, ArrowUpDown, Flame, Zap, Clock, Tag, TrendingDown } from "lucide-react";
import { ProductComparison } from "@/components/ProductComparison";
import { Slider } from "@/components/ui/slider";
import { BackToTop } from "@/components/BackToTop";
import { ProductBreadcrumb } from "@/components/ProductBreadcrumb";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";
import { ProductSkeleton } from "@/components/ProductSkeleton";
import { useFavorites } from "@/hooks/use-favorites";
import FavoriteButton from "@/components/FavoriteButton";
import { ProductCardImage } from "@/components/ProductCardImage";
import { useTranslations } from "@/hooks/use-translations";
import * as LucideIcons from "lucide-react";
import SEO from "@/components/SEO";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { trackFilterEvent } from "@/lib/filter-tracker";
import { useIsMobile } from "@/hooks/use-mobile";
import { browserStorage } from "@/lib/browser-storage";

interface Category {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  sort_order: number;
}

const FILTER_STORAGE_KEY = "products_filters_v1";
const loadStored = () => {
  try {
    const value = JSON.parse(browserStorage.getItem(FILTER_STORAGE_KEY) || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const sorts = ["newest", "price-asc", "price-desc", "name-asc", "name-desc"];
    return {
      sortBy: sorts.includes(value.sortBy) ? value.sortBy : "newest",
      filterPromotion: typeof value.filterPromotion === "string" ? value.filterPromotion : "all",
      filterCategory: typeof value.filterCategory === "string" ? value.filterCategory : "all",
      showOnlyInStock: value.showOnlyInStock === true,
      priceMin: typeof value.priceMin === "string" ? value.priceMin : "",
      priceMax: typeof value.priceMax === "string" ? value.priceMax : "",
      priceSlider: Array.isArray(value.priceSlider) && value.priceSlider.length === 2
        && value.priceSlider.every((n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0)
        && value.priceSlider[0] <= value.priceSlider[1] ? value.priceSlider : [0, 50000],
    };
  } catch { return {}; }
};

const Products = () => {
  const stored = (typeof window !== "undefined") ? loadStored() : {};
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productTranslations, setProductTranslations] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<string>(stored.sortBy || "newest");
  const [filterPromotion, setFilterPromotion] = useState<string>(stored.filterPromotion || "all");
  const [filterCategory, setFilterCategory] = useState<string>(stored.filterCategory || "all");
  const [showOnlyInStock, setShowOnlyInStock] = useState<boolean>(stored.showOnlyInStock || false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priceRange, setPriceRange] = useState({ min: stored.priceMin || "", max: stored.priceMax || "" });
  const [priceSlider, setPriceSlider] = useState<[number, number]>(stored.priceSlider || [0, 50000]);
  const [maxProductPrice, setMaxProductPrice] = useState(50000);
  const [showFilters, setShowFilters] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { t, formatPrice, currentLanguage } = useTranslations();
  const lastResultCountRef = useRef<number>(0);

  const getPromoBadgeConfig = (badge: string) => {
    const b = (badge || "").toLowerCase();
    if (b.includes("hızlı teslimat")) return { icon: <Zap className="h-3 w-3" />, className: "bg-emerald-500 text-white border-0 shadow-md shadow-emerald-500/30 animate-pulse" };
    if (b.includes("sınırlı stok")) return { icon: <Flame className="h-3 w-3" />, className: "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 shadow-md shadow-orange-500/30 animate-pulse" };
    if (b.includes("en geç yarın kargoda")) return { icon: <Clock className="h-3 w-3" />, className: "bg-violet-600 text-white border-0 shadow-md shadow-violet-500/30" };
    if (b.includes("indirim")) return { icon: <TrendingDown className="h-3 w-3" />, className: "bg-gradient-to-r from-red-600 to-pink-600 text-white border-0 shadow-lg shadow-red-500/40 font-bold animate-bounce" };
    return { icon: <Tag className="h-3 w-3" />, className: "bg-primary text-primary-foreground border-0" };
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadProductTranslations();

    const channel = supabase
      .channel("products-page-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        loadProducts();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => {
        loadCategories();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "product_translations" }, () => {
        loadProductTranslations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // URL'den arama sorgusunu al
  useEffect(() => {
    const urlQuery = new URLSearchParams(location.search).get("query") || "";
    setSearchQuery(urlQuery);
  }, [location.search]);

  // Persist filter selections to localStorage
  useEffect(() => {
    try {
      browserStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify({
        sortBy, filterPromotion, filterCategory, showOnlyInStock,
        priceMin: priceRange.min, priceMax: priceRange.max, priceSlider,
      }));
    } catch {}
  }, [sortBy, filterPromotion, filterCategory, showOnlyInStock, priceRange, priceSlider]);

  useEffect(() => { const refresh = () => { void loadProducts(); }; window.addEventListener(PRICES_CHANGED, refresh); return () => window.removeEventListener(PRICES_CHANGED, refresh); }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data } = await (supabase as any)
        .from("products")
        .select(`
          *,
          product_images (
            id,
            image_url
          ),
          product_reviews (
            rating
          ),
          product_categories (
            category_id,
            categories (
              id,
              name,
              icon
            )
          )
        `)
        .order("created_at", { ascending: false });
      if (data) {
        const priced = await hydratePrices(data);
        setProducts(priced);
        const prices = priced.map((p: any) => parseFloat(p.discounted_price ?? p.price));
        const mp = Math.max(...prices, 100);
        setMaxProductPrice(Math.ceil(mp / 100) * 100);
        setPriceSlider([0, Math.ceil(mp / 100) * 100]);
      }
    } catch (error) {
      logger.error("Ürünler yüklenemedi", error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (data) setCategories(data);
  };

  const loadProductTranslations = async () => {
    if (currentLanguage === "tr") return;
    
    const { data } = await (supabase as any)
      .from("product_translations")
      .select("product_id, title, description")
      .eq("language_code", currentLanguage);
    
    if (data) {
      const transMap: Record<string, any> = {};
      data.forEach((t: any) => {
        transMap[t.product_id] = { title: t.title, description: t.description };
      });
      setProductTranslations(transMap);
    }
  };

  // Reload translations when language changes
  useEffect(() => {
    loadProductTranslations();
  }, [currentLanguage]);

  const getProductTitle = (product: any) => {
    if (currentLanguage !== "tr" && productTranslations[product.id]?.title) {
      return productTranslations[product.id].title;
    }
    return product.title;
  };

  const handleAddToCart = async (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (product.stock_status === "out_of_stock") {
      toast({
        variant: "destructive",
        title: "Stokta Yok",
        description: "Bu ürün şu anda stokta bulunmamaktadır",
      });
      return;
    }
    
    const { error } = await addToCart(productId, 1);
    if (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: error.message || "Sepete eklenemedi",
      });
    } else {
      toast({
        title: "Başarılı",
        description: "Ürün sepete eklendi",
      });
    }
  };

  const getIconComponent = (iconName: string | null) => {
    if (!iconName) return null;
    const IconComponent = (LucideIcons as any)[iconName];
    return IconComponent ? <IconComponent className="h-4 w-4" /> : null;
  };

  const clearFilters = () => {
    setFilterPromotion("all");
    setFilterCategory("all");
    setShowOnlyInStock(false);
    setPriceRange({ min: "", max: "" });
    setPriceSlider([0, maxProductPrice]);
    setSearchQuery("");
    trackFilterEvent("clear", "all");
  };

  const handleSetCategory = (id: string) => {
    setFilterCategory(id);
    trackFilterEvent("apply", "category", id);
  };
  const handleSetPromotion = (v: string) => {
    setFilterPromotion(v);
    trackFilterEvent("apply", "promotion", v);
  };
  const handleSetSort = (v: string) => {
    setSortBy(v);
    trackFilterEvent("apply", "sort", v);
  };
  const handleToggleStock = (v: boolean) => {
    setShowOnlyInStock(v);
    trackFilterEvent("apply", "in_stock", v ? "true" : "false");
  };
  const handleChipRemove = (key: string) => {
    trackFilterEvent("chip_remove", key);
  };

  const hasActiveFilters = filterPromotion !== "all" || filterCategory !== "all" || showOnlyInStock || priceRange.min || priceRange.max || searchQuery;

  const filtered = products.filter((p) => {
    const title = (getProductTitle(p) || "").toLowerCase();
    const desc = ((currentLanguage !== "tr" && productTranslations[p.id]?.description) || p.description || "").toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesQuery = !query || title.includes(query) || desc.includes(query);
    
    const matchesStock = !showOnlyInStock || (p.stock_status === "in_stock" || p.stock_status === "limited_stock");
    
    const productCategoryIds = p.product_categories?.map((pc: any) => pc.category_id) || [];
    const matchesCategory = filterCategory === "all" || productCategoryIds.includes(filterCategory);
    
    const effectivePrice = parseFloat(p.discounted_price ?? p.price);
    const matchesPrice = effectivePrice >= priceSlider[0] && effectivePrice <= priceSlider[1];
    
    if (filterPromotion === "all") return matchesQuery && matchesStock && matchesCategory && matchesPrice;
    return matchesQuery && matchesStock && matchesCategory && matchesPrice && p.promotion_badges?.includes(filterPromotion);
  });

  const sortedProducts = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "price-asc":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-desc":
        return parseFloat(b.price) - parseFloat(a.price);
      case "name-asc":
        return a.title.localeCompare(b.title, 'tr');
      case "name-desc":
        return b.title.localeCompare(a.title, 'tr');
      case "rating":
        const avgA = a.product_reviews?.length > 0 
          ? a.product_reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / a.product_reviews.length 
          : 0;
        const avgB = b.product_reviews?.length > 0 
          ? b.product_reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / b.product_reviews.length 
          : 0;
        return avgB - avgA;
      default:
        return 0;
    }
  });

  // Track result count after filters settle
  useEffect(() => {
    if (loading) return;
    if (!hasActiveFilters && sortedProducts.length === products.length) return;
    if (lastResultCountRef.current === sortedProducts.length) return;
    lastResultCountRef.current = sortedProducts.length;
    const tid = setTimeout(() => trackFilterEvent("result", "page", null, sortedProducts.length), 600);
    return () => clearTimeout(tid);
  }, [sortedProducts.length, loading, hasActiveFilters, products.length]);


  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <SEO
        title="Ürünlerimiz - Tüm Katalog"
        description="Kuantum Ticaret ürün kataloğu: kaliteli, kişiselleştirilebilir ürünleri filtreleyin, karşılaştırın ve hızlıca sipariş verin."
        path="/products"
        jsonLd={{ "@type": "CollectionPage", name: "Ürünlerimiz" }}
      />
      <CampaignBanner currentPage="products" />
      <Navbar />
      <div className="container mx-auto px-4 py-16">
        <ProductBreadcrumb items={[{ label: "Ürünler" }]} />
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-center flex-1">Ürünlerimiz</h1>
          <ProductComparison />
        </div>
        
        {/* Kategoriler */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center mb-6" role="group" aria-label="Kategori filtreleri">
            <Button
              variant={filterCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => handleSetCategory("all")}
              aria-pressed={filterCategory === "all"}
              className="focus-visible:ring-2 focus-visible:ring-primary"
            >
              Tümü
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={filterCategory === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => handleSetCategory(cat.id)}
                aria-pressed={filterCategory === cat.id}
                className="flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-primary"
              >
                {getIconComponent(cat.icon)}
                {cat.name}
              </Button>
            ))}
          </div>
        )}


        {/* Arama ve Filtreler — sticky */}
        <div className="space-y-4 mb-8 sticky top-[68px] z-30 -mx-4 px-4 py-3 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70 border-b border-border/60">
          {/* Arama ve Sıralama */}
          <div className="flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("search_products", "Ürün ara...")}
                className="pl-10"
              />
            </div>
            
            {/* Sıralama - Filtrelerin dışında */}
            <Select value={sortBy} onValueChange={handleSetSort}>
              <SelectTrigger className="w-full sm:w-48">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                <SelectValue placeholder={t("sort", "Sırala")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{t("newest", "En Yeni")}</SelectItem>
                <SelectItem value="price-asc">{t("price_asc", "Fiyat (Artan)")}</SelectItem>
                <SelectItem value="price-desc">{t("price_desc", "Fiyat (Azalan)")}</SelectItem>
                <SelectItem value="name-asc">{t("name_asc", "A'dan Z'ye")}</SelectItem>
                <SelectItem value="name-desc">{t("name_desc", "Z'den A'ya")}</SelectItem>
                <SelectItem value="rating">{t("most_rated", "En Çok Değerlendirilen")}</SelectItem>
              </SelectContent>
            </Select>

            {isMobile ? (
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2" aria-label="Filtreleri aç">
                    <Filter className="h-4 w-4" />
                    {t("filters", "Filtreler")}
                    {hasActiveFilters && (<Badge variant="secondary" className="ml-1">!</Badge>)}
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
                  <SheetHeader><SheetTitle>Filtreler</SheetTitle></SheetHeader>
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Promosyon</label>
                      <Select value={filterPromotion} onValueChange={handleSetPromotion}>
                        <SelectTrigger><SelectValue placeholder="Filtrele" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tüm Promosyonlar</SelectItem>
                          <SelectItem value="En Geç Yarın Kargoda">En Geç Yarın Kargoda</SelectItem>
                          <SelectItem value="Hızlı Teslimat">Hızlı Teslimat</SelectItem>
                          <SelectItem value="Sınırlı Stok">Sınırlı Stok</SelectItem>
                          <SelectItem value="İndirim">İndirim</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Fiyat Aralığı</label>
                      <Slider min={0} max={maxProductPrice} step={10} value={priceSlider} onValueChange={(val) => setPriceSlider(val as [number, number])} />
                      <div className="flex justify-between text-xs text-muted-foreground"><span>₺{priceSlider[0].toLocaleString("tr-TR")}</span><span>₺{priceSlider[1].toLocaleString("tr-TR")}</span></div>
                    </div>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={showOnlyInStock} onChange={(e) => handleToggleStock(e.target.checked)} className="w-4 h-4" />
                      <span className="text-sm">Sadece Stokta</span>
                    </label>
                    <div className="flex gap-2 pt-2 sticky bottom-0 bg-background py-2">
                      <Button variant="outline" onClick={clearFilters} className="flex-1">Temizle</Button>
                      <Button onClick={() => setMobileFiltersOpen(false)} className="flex-1">Uygula</Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
                aria-expanded={showFilters}
                aria-controls="advanced-filters-panel"
              >
                <Filter className="h-4 w-4" />
                {t("filters", "Filtreler")}
                {hasActiveFilters && (<Badge variant="secondary" className="ml-1">!</Badge>)}
              </Button>
            )}
          </div>

          {/* Aktif filtre çipleri */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 max-w-4xl mx-auto motion-safe:animate-fade-in" role="region" aria-label="Aktif filtreler">
              <span className="text-xs text-muted-foreground">Aktif filtreler:</span>
              {searchQuery && (
                <Badge variant="secondary" className="gap-1 pr-1 focus-within:ring-2 focus-within:ring-primary">
                  Arama: "{searchQuery}"
                  <button onClick={() => { setSearchQuery(""); handleChipRemove("search"); }} className="hover:bg-muted-foreground/20 rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={`Arama filtresini kaldır: ${searchQuery}`}>
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              )}
              {filterCategory !== "all" && (
                <Badge variant="secondary" className="gap-1 pr-1 focus-within:ring-2 focus-within:ring-primary">
                  Kategori: {categories.find(c => c.id === filterCategory)?.name || ""}
                  <button onClick={() => { handleSetCategory("all"); handleChipRemove("category"); }} className="hover:bg-muted-foreground/20 rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Kategori filtresini kaldır">
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              )}
              {filterPromotion !== "all" && (
                <Badge variant="secondary" className="gap-1 pr-1 focus-within:ring-2 focus-within:ring-primary">
                  Etiket: {filterPromotion}
                  <button onClick={() => { handleSetPromotion("all"); handleChipRemove("promotion"); }} className="hover:bg-muted-foreground/20 rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={`Etiket filtresini kaldır: ${filterPromotion}`}>
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              )}
              {showOnlyInStock && (
                <Badge variant="secondary" className="gap-1 pr-1 focus-within:ring-2 focus-within:ring-primary">
                  Sadece stokta
                  <button onClick={() => { handleToggleStock(false); handleChipRemove("in_stock"); }} className="hover:bg-muted-foreground/20 rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Stok filtresini kaldır">
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              )}
              {(priceRange.min || priceRange.max) && (
                <Badge variant="secondary" className="gap-1 pr-1 focus-within:ring-2 focus-within:ring-primary">
                  Fiyat: {priceRange.min || 0} – {priceRange.max || "∞"}
                  <button onClick={() => { setPriceRange({ min: "", max: "" }); setPriceSlider([0, maxProductPrice]); handleChipRemove("price"); }} className="hover:bg-muted-foreground/20 rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Fiyat filtresini kaldır">
                    <X className="h-3 w-3" aria-hidden />
                  </button>
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 text-xs text-destructive hover:text-destructive">

                Tümünü temizle
              </Button>
            </div>
          )}

          {/* Gelişmiş Filtreler */}
          {showFilters && (
            <Card className="max-w-4xl mx-auto motion-safe:animate-fade-in" id="advanced-filters-panel">

              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Promosyon Filtresi */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Promosyon</label>
                    <Select value={filterPromotion} onValueChange={handleSetPromotion}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filtrele" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tüm Promosyonlar</SelectItem>
                        <SelectItem value="En Geç Yarın Kargoda">En Geç Yarın Kargoda</SelectItem>
                        <SelectItem value="Hızlı Teslimat">Hızlı Teslimat</SelectItem>
                        <SelectItem value="Sınırlı Stok">Sınırlı Stok</SelectItem>
                        <SelectItem value="İndirim">İndirim</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Fiyat Aralığı */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Fiyat Aralığı</label>
                    <Slider
                      min={0}
                      max={maxProductPrice}
                      step={10}
                      value={priceSlider}
                      onValueChange={(val) => setPriceSlider(val as [number, number])}
                      className="mt-4"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>₺{priceSlider[0].toLocaleString("tr-TR")}</span>
                      <span>₺{priceSlider[1].toLocaleString("tr-TR")}</span>
                    </div>
                  </div>

                  {/* Stok Filtresi */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Stok Durumu</label>
                    <div className="flex items-center h-10">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showOnlyInStock}
                          onChange={(e) => handleToggleStock(e.target.checked)}
                          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <span className="text-sm">Sadece Stokta</span>
                      </label>
                    </div>
                  </div>
                </div>

                {hasActiveFilters && (
                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">
                      {sortedProducts.length} ürün bulundu
                    </p>
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Filtreleri Temizle
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Ürünler Yakında</CardTitle>
              <CardDescription>
                Ürünlerimiz çok yakında burada olacak. Bizi takip etmeye devam edin!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Kaliteli ve özenle seçilmiş ürünlerimizi sizler için hazırlıyoruz.
              </p>
            </CardContent>
          </Card>
        ) : sortedProducts.length === 0 ? (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">Arama kriterlerinize uygun ürün bulunamadı</p>
              <Button variant="outline" onClick={clearFilters}>
                Filtreleri Temizle
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProducts.map((product) => (
              <Card
                key={product.id}
                className="hover:shadow-lg transition-shadow cursor-pointer relative"
                onClick={() => navigate(`/products/${product.id}`)}
              >
                {product.product_images?.[0] && (
                  <div className="w-full h-48 overflow-hidden relative">
                    <ProductCardImage
                      images={product.product_images}
                      alt={product.title}
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <FavoriteButton
                        isFavorite={isFavorite(product.id)}
                        onClick={() => toggleFavorite(product.id)}
                        className="bg-background/80 backdrop-blur-sm rounded-full w-10 h-10"
                      />
                      <Button
                        size="default"
                        className="group overflow-hidden rounded-full shadow-lg transition-all duration-300 hover:w-auto hover:px-4 w-10 h-10 p-0"
                        onClick={(e) => handleAddToCart(product.id, e)}
                      >
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
                          <span className="max-w-0 overflow-hidden opacity-0 transition-all duration-300 group-hover:max-w-xs group-hover:opacity-100">
                            Sepete Ekle
                          </span>
                        </div>
                      </Button>
                    </div>
                    {product.promotion_badges && product.promotion_badges.length > 0 && (
                      <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                        {product.promotion_badges.map((badge: string, idx: number) => {
                          const config = getPromoBadgeConfig(badge);
                          return (
                            <span key={idx} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.className}`}>
                              {config.icon}
                              {badge}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {product.product_categories && product.product_categories.length > 0 && (
                      <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                        {product.product_categories.slice(0, 2).map((pc: any, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs flex items-center gap-1">
                            {getIconComponent(pc.categories?.icon)}
                            {pc.categories?.name}
                          </Badge>
                        ))}
                        {product.product_categories.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{product.product_categories.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg">{getProductTitle(product)}</CardTitle>
                    <div className="flex items-center justify-between">
                    <div>
                      {product.discounted_price != null ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm line-through text-muted-foreground">{formatPrice(parseFloat(product.price))}</span>
                          <span className="text-2xl font-bold text-green-600">{formatPrice(parseFloat(product.discounted_price))}</span>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold shadow-sm">
                            <TrendingDown className="h-3 w-3" />
                            %{Math.round(((parseFloat(product.price) - parseFloat(product.discounted_price)) / parseFloat(product.price)) * 100)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-2xl font-bold text-primary">{formatPrice(parseFloat(product.price))}</span>
                      )}
                    </div>
                    {product.stock_status !== 'in_stock' && (
                      <Badge variant={product.stock_status === 'out_of_stock' ? 'destructive' : 'secondary'}>
                        {product.stock_status === 'limited_stock' ? 'Sınırlı' : 'Tükendi'}
                      </Badge>
                    )}
                  </div>
                  {product.stock_quantity !== null && product.stock_quantity <= 5 && product.stock_status !== 'out_of_stock' && (
                    <div className="mt-2">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-sm animate-pulse">
                        <Flame className="h-3 w-3" />
                        Son {product.stock_quantity} Adet — Acele Et!
                      </span>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {(currentLanguage !== "tr" && productTranslations[product.id]?.description 
                    ? productTranslations[product.id].description 
                    : product.description) && (
                    <p className="text-muted-foreground line-clamp-2">
                      {currentLanguage !== "tr" && productTranslations[product.id]?.description 
                        ? productTranslations[product.id].description 
                        : product.description}
                    </p>
                  )}
                  {product.product_reviews?.length > 0 && (
                    <div className="mt-2 text-sm text-muted-foreground">
                      ⭐ {(product.product_reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / product.product_reviews.length).toFixed(1)} ({product.product_reviews.length} değerlendirme)
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Footer />
      <BackToTop />
    </div>
  );
};

export default Products;