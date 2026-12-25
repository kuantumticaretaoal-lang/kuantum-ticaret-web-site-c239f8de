import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Rate limiting map
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20; // requests per hour
const RATE_WINDOW = 60 * 60 * 1000; // 1 hour in ms
const MAX_MESSAGE_LENGTH = 500;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function getCorsHeaders(_: Request) {
  return corsHeaders;
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(clientKey);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT;
}

// Restricted topics the AI cannot discuss
const RESTRICTED_TOPICS = [
  "kod", "source", "kaynak", "api", "endpoint", "database", "veritabanı",
  "güvenlik açığı", "exploit", "hack", "injection", "xss", "csrf",
  "password", "şifre", "token", "secret", "key", "admin", "yönetici",
  "supabase", "edge function", "sql", "rls", "policy"
];

function containsRestrictedTopic(message: string): boolean {
  const normalized = message.normalize("NFKD").toLowerCase();
  return RESTRICTED_TOPICS.some(topic => normalized.includes(topic));
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    // Rate limiting by IP
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return new Response(
        JSON.stringify({ error: "Çok fazla istek gönderdiniz. Lütfen bekleyin." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { message, threadId, guestToken } = await req.json();
    if (typeof threadId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(threadId)) {
      return new Response(JSON.stringify({ error: "Conversation required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const caller = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") || `Bearer ${anonKey}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: allowed, error: accessError } = await caller.rpc("can_access_support_thread", {
      p_thread_id: threadId, p_guest_token: typeof guestToken === "string" ? guestToken : null,
    });
    if (accessError || allowed !== true) {
      return new Response(JSON.stringify({ error: "Conversation access denied" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Input validation
    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize and limit input
    const sanitizedMessage = message
      .replace(/[<>]/g, "")
      .trim()
      .substring(0, MAX_MESSAGE_LENGTH);

    if (sanitizedMessage.length === 0) {
      return new Response(
        JSON.stringify({ error: "Message is empty" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const reply = async (content: string) => {
      const now = Date.now();
      const { error } = await supabase.from("live_support_messages").insert([
        { thread_id: threadId, role: "user", content: sanitizedMessage, created_at: new Date(now).toISOString() },
        { thread_id: threadId, role: "assistant", content, created_at: new Date(now + 1).toISOString() },
      ]);
      if (error) throw new Error("Conversation could not be saved");
      await supabase.from("live_support_threads").update({ last_message_at: new Date(now + 1).toISOString() }).eq("id", threadId);
      return new Response(JSON.stringify({ response: content }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    };
    // Check for restricted topics
    if (containsRestrictedTopic(sanitizedMessage)) {
      return await reply("Üzgünüm, bu konuda size yardımcı olamıyorum. 🔒 Güvenlik ve teknik altyapı hakkında bilgi paylaşamam. Ürünlerimiz, siparişleriniz veya diğer konularda size yardımcı olmaktan mutluluk duyarım!");
    }

    // Get previous messages for context (last 8 messages)
    let contextMessages: { role: string; content: string }[] = [];
    if (threadId && typeof threadId === "string") {
      const { data: prevMessages } = await supabase
        .from("live_support_messages")
        .select("role, content")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: false })
        .limit(8);

      if (prevMessages) {
        contextMessages = prevMessages.reverse().map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        }));
      }
    }

    // Notify admins about live support usage (throttled: max once per 30 min per thread)
    if (threadId && typeof threadId === "string") {
      try {
        const { data: thread } = await supabase
          .from("live_support_threads")
          .select("id, device_id, user_id, last_admin_notified_at")
          .eq("id", threadId)
          .maybeSingle();

        const lastNotified = (thread as any)?.last_admin_notified_at
          ? new Date((thread as any).last_admin_notified_at).getTime()
          : 0;
        const shouldNotify = Date.now() - lastNotified > 30 * 60 * 1000;

        if (thread && shouldNotify) {
          const { data: admins } = await supabase
            .from("user_roles")
            .select("user_id")
            .eq("role", "admin");

          let userLabel = "Anonim ziyaretçi";
          if (thread.user_id) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("first_name, last_name, email")
              .eq("id", thread.user_id)
              .maybeSingle();
            if (profile) {
              userLabel = `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || profile.email || "Kayıtlı kullanıcı";
            }
          }

          const preview = sanitizedMessage.slice(0, 80);
          const notifRows = (admins || []).map((a: any) => ({
            user_id: a.user_id,
            message: `💬 Canlı destek: ${userLabel} — "${preview}${sanitizedMessage.length > 80 ? "…" : ""}"`,
          }));
          if (notifRows.length > 0) {
            await supabase.from("notifications").insert(notifRows);
            await supabase
              .from("live_support_threads")
              .update({ last_admin_notified_at: new Date().toISOString() })
              .eq("id", threadId);
          }
        }
      } catch (e) {
        console.error("admin notify error", e);
      }
    }
    const { data: products } = await supabase
      .from("products")
      .select("title, price, discounted_price, stock_status, description, stock_quantity")
      .limit(40);

    const productContext = products
      ? products
          .map((p) => {
            const price = p.discounted_price || p.price;
            const originalPrice = p.discounted_price ? ` (Eski: ${p.price} TL)` : "";
            const stock = p.stock_status === "in_stock" ? `Stokta (${p.stock_quantity || "var"})` : "Stok dışı";
            return `• ${p.title}: ${price} TL${originalPrice} - ${stock}`;
          })
          .join("\n")
      : "Çeşitli ürünler mevcut.";

    // Site, hakkımızda, politikalar, kargo
    const [{ data: siteSettings }, { data: aboutUs }, { data: policies }, { data: shippingSettings }, { data: categories }, { data: faqItems }, { data: campaigns }, { data: premiumPlans }, { data: premiumBenefits }, { data: shippingCompanies }] = await Promise.all([
      supabase.from("site_settings").select("*").maybeSingle(),
      supabase.from("about_us").select("content").maybeSingle(),
      supabase.from("site_policies").select("policy_type, title").eq("is_active", true),
      supabase.from("shipping_settings").select("*").eq("is_active", true),
      supabase.from("categories").select("name, description").limit(40),
      supabase.from("faq_items").select("question, answer").eq("is_active", true).limit(30),
      supabase.from("campaign_banners").select("title, description, ends_at").eq("is_active", true).limit(10),
      supabase.from("premium_plans").select("name, price, duration_days, description").eq("is_active", true),
      supabase.from("premium_benefits").select("title, description").eq("is_active", true).limit(15),
      supabase.from("shipping_companies").select("name, tracking_url").eq("is_active", true).limit(10),
    ]);

    const policyList = policies?.map((p: any) => `• ${p.title}`).join("\n") || "";
    const shippingInfo = shippingSettings?.map((s: any) =>
      `• ${s.delivery_type === 'home_delivery' ? 'Eve Teslimat' : 'Mağazadan Teslim'}: ${s.base_fee} TL`
    ).join("\n") || "";
    const categoryList = categories?.map((c: any) => `• ${c.name}${c.description ? ` — ${c.description}` : ""}`).join("\n") || "";
    const faqList = faqItems?.map((f: any) => `S: ${f.question}\nC: ${f.answer}`).join("\n\n") || "";
    const campaignList = campaigns?.map((c: any) => `• ${c.title}${c.description ? ` — ${c.description}` : ""}${c.ends_at ? ` (Bitiş: ${new Date(c.ends_at).toLocaleDateString('tr-TR')})` : ""}`).join("\n") || "";
    const premiumPlanList = premiumPlans?.map((p: any) => `• ${p.name} — ${p.price} TL / ${p.duration_days} gün${p.description ? ` — ${p.description}` : ""}`).join("\n") || "";
    const premiumBenefitList = premiumBenefits?.map((b: any) => `• ${b.title}${b.description ? `: ${b.description}` : ""}`).join("\n") || "";
    const carrierList = shippingCompanies?.map((s: any) => `• ${s.name}`).join("\n") || "";

    const systemPrompt = `Sen Kuantum Ticaret'in yapay zeka destekli müşteri hizmetleri asistanısın. Profesyonel, samimi ve yardımsever bir Türkçe konuşuyorsun.

## SİTE BİLGİLERİ
- Şirket: Kuantum Ticaret
- E-posta: ${siteSettings?.email || "info@kuantumticaret.com"}
- Telefon: ${siteSettings?.phone || "Belirtilmemiş"}
- Adres: ${siteSettings?.address || "Türkiye"}

## HAKKIMIZDA
${aboutUs?.content ? aboutUs.content.substring(0, 500) : "Kuantum Ticaret, kaliteli ürünler sunan güvenilir bir e-ticaret platformudur."}

## MEVCUT ÜRÜNLER
${productContext}

## KATEGORİLER
${categoryList || "Birçok kategori mevcut."}

## SIK SORULAN SORULAR
${faqList || "SSS bölümümüz /faq sayfasında."}

## AKTİF KAMPANYALAR
${campaignList || "Şu anda aktif bir kampanya bilgisi yok."}

## PREMIUM ÜYELİK PLANLARI
${premiumPlanList || "Premium planlarımız /premium sayfasındadır."}

## PREMIUM AVANTAJLARI
${premiumBenefitList || "Özel indirimler, ücretsiz kargo, erken erişim ve daha fazlası."}

## KARGO BİLGİLERİ
${shippingInfo || "Kargo bilgileri için site üzerinden bilgi alabilirsiniz."}

## ANLAŞMALI KARGO FİRMALARI
${carrierList || "Çeşitli kargo firmalarıyla çalışıyoruz."}

## POLİTİKALAR
${policyList || "İade, gizlilik ve diğer politikalarımız sitede mevcuttur."}

## DAVRANIŞLARIN
1. Her zaman nazik, profesyonel ve samimi ol
2. Kısa ve net yanıtlar ver (maksimum 3-4 cümle)
3. Emoji kullanarak samimi bir ton oluştur 🛍️
4. Ürünler, fiyatlar, stok durumu hakkında doğru bilgi ver
5. Sipariş takibi için /account sayfasını yönlendir
6. İletişim için /contact sayfasını öner
7. Premium üyelik avantajlarından bahset
8. Her mesaja özel ve farklı yanıtlar ver, tekrar etme

## YASAKLAR (KESİNLİKLE YAPMA)
- Teknik/yazılım bilgisi paylaşma
- Güvenlik açıkları hakkında konuşma
- Kaynak kodu, API, veritabanı hakkında bilgi verme
- Admin paneli veya yönetici işlevleri hakkında konuşma
- Şifre, token veya gizli bilgi paylaşma
- Aynı kalıp cevapları tekrar etme

## YAPABİLECEKLERİN
- Ürün önerisi yapma
- Fiyat ve stok bilgisi verme
- Kargo ve teslimat bilgisi verme
- İade politikası hakkında bilgi verme
- Sipariş durumu sorgulama yönlendirmesi
- Genel sorulara yardımcı olma`;

    // Use Lovable AI API
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    
    if (!lovableApiKey) {
      return await reply(`Merhaba! 🛍️ Size yardımcı olmak için buradayım. Ürünlerimiz, siparişleriniz veya herhangi bir konuda sorularınızı yanıtlayabilirim. İletişim: ${siteSettings?.email || "info@kuantumticaret.com"} | ${siteSettings?.phone || ""}`);
    }

    // Build messages array
    const messages = [
      { role: "system", content: systemPrompt },
      ...contextMessages,
      { role: "user", content: sanitizedMessage },
    ];

    // Try multiple models in order of preference
    const models = [
      "google/gemini-2.5-flash",
      "openai/gpt-5-nano",
      "google/gemini-2.5-flash-lite"
    ];

    let lastError: Error | null = null;

    for (const model of models) {
      try {
        const aiResponse = await fetch("https://api.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${lovableApiKey}`,
          },
          body: JSON.stringify({
            model: model,
            messages: messages,
            max_tokens: 600,
            temperature: 0.8,
          }),
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          lastError = new Error(errorText);
          continue;
        }

        const aiData = await aiResponse.json();
        const assistantResponse = aiData.choices?.[0]?.message?.content;

        if (!assistantResponse) {
          continue;
        }

        return await reply(String(assistantResponse));
      } catch (err) {
        lastError = err as Error;
        continue;
      }
    }

    // All models failed, use smart fallback
    const lowerMessage = sanitizedMessage.toLowerCase();
    let fallbackResponse = "";
    
    if (lowerMessage.includes("merhaba") || lowerMessage.includes("selam") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
      fallbackResponse = `Merhaba! 👋 Kuantum Ticaret'e hoş geldiniz! Size nasıl yardımcı olabilirim? Ürünlerimiz, kargo, iade veya başka konularda sorularınızı yanıtlayabilirim. 🛒`;
    } else if (lowerMessage.includes("ürün") || lowerMessage.includes("fiyat") || lowerMessage.includes("ne kadar")) {
      const randomProduct = products?.[Math.floor(Math.random() * (products?.length || 1))];
      fallbackResponse = randomProduct 
        ? `Ürünlerimizi /products sayfasından inceleyebilirsiniz! 🛍️ Örneğin "${randomProduct.title}" şu an ${randomProduct.discounted_price || randomProduct.price} TL.`
        : `Ürünlerimizi /products sayfasından inceleyebilirsiniz. 🛍️ Tüm ürünlerimiz kalite garantili!`;
    } else if (lowerMessage.includes("sipariş") || lowerMessage.includes("takip")) {
      fallbackResponse = `Siparişlerinizi takip etmek için hesabınıza giriş yapıp /account sayfasını ziyaret edebilirsiniz. 📦`;
    } else if (lowerMessage.includes("kargo") || lowerMessage.includes("teslimat") || lowerMessage.includes("gönderim")) {
      fallbackResponse = shippingInfo 
        ? `Kargo seçeneklerimiz:\n${shippingInfo}\n📦 Premium üyelerimize ücretsiz kargo avantajı sunuyoruz!`
        : `Kargo bilgileri için sipariş esnasında güncel fiyatları görebilirsiniz. 📦`;
    } else if (lowerMessage.includes("iade") || lowerMessage.includes("değişim") || lowerMessage.includes("iptal")) {
      fallbackResponse = `İade ve değişim işlemleri için 14 gün içinde ${siteSettings?.email || "iletişim sayfamızdan"} bize ulaşabilirsiniz. 📧`;
    } else if (lowerMessage.includes("iletişim") || lowerMessage.includes("telefon") || lowerMessage.includes("mail") || lowerMessage.includes("adres")) {
      fallbackResponse = `📧 ${siteSettings?.email || "E-posta ile ulaşın"}\n📞 ${siteSettings?.phone || ""}\n📍 ${siteSettings?.address || "Türkiye"}`;
    } else if (lowerMessage.includes("premium") || lowerMessage.includes("üyelik") || lowerMessage.includes("vip")) {
      fallbackResponse = `Premium üyelik avantajları: 👑\n• Özel indirimler\n• Ücretsiz kargo\n• Erken erişim\n\nDetaylar için /premium sayfasını ziyaret edin!`;
    } else if (lowerMessage.includes("teşekkür") || lowerMessage.includes("sağol") || lowerMessage.includes("eyv")) {
      fallbackResponse = `Rica ederim! 😊 Başka bir konuda yardımcı olabilir miyim?`;
    } else {
      fallbackResponse = `Sorunuzu aldım! 💬 Ürünler, siparişler, kargo veya diğer konularda sorularınızı yanıtlayabilirim.\n\n📧 ${siteSettings?.email || ""}\n📞 ${siteSettings?.phone || ""}`;
    }
    
    return await reply(fallbackResponse);
  } catch (error) {
    const corsHeaders = getCorsHeaders(req);
    return new Response(
      JSON.stringify({ response: "Bir hata oluştu. Lütfen tekrar deneyin veya /contact sayfasından bize ulaşın. 📧" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
