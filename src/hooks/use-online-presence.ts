import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const PRESENCE_UPDATED_EVENT = "kuantum:presence-updated";

export const useOnlinePresence = () => {
  useEffect(() => {
    let presenceChannel: ReturnType<typeof supabase.channel> | null = null;
    let disposed = false;
    let generation = 0;
    const stop = async () => {
      const channel = presenceChannel;
      presenceChannel = null;
      if (channel) { await channel.untrack(); await supabase.removeChannel(channel); }
    };

    const setupPresence = async () => {
      const current = ++generation;
      await stop();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user || disposed || current !== generation) return;

      // Kullanıcı bilgilerini al
      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, email")
        .eq("id", user.id)
        .single();

      // Check if user is admin before tracking presence with details
      const { data: isAdmin } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin' as const,
      });
      if (disposed || current !== generation) return;

      presenceChannel = supabase.channel("online-users", {
        config: {
          presence: {
            key: user.id,
          },
        },
      });

      presenceChannel
        .on("presence", { event: "sync" }, () => {
          window.dispatchEvent(new Event(PRESENCE_UPDATED_EVENT));
        })
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            // Only broadcast PII for admin users; regular users send minimal data
            if (isAdmin) {
              await presenceChannel?.track({
                userId: user.id,
                email: profile?.email || user.email || "",
                firstName: profile?.first_name || "",
                lastName: profile?.last_name || "",
                timestamp: Date.now(),
              });
            } else {
              await presenceChannel?.track({
                userId: user.id,
                timestamp: Date.now(),
              });
            }
          }
        });
    };

    const start = () => { void setupPresence().catch(() => { /* Optional presence must not break shopping. */ }); };
    start();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => { if (!disposed) start(); }, 0);
    });

    return () => {
      disposed = true;
      generation++;
      subscription.unsubscribe();
      void stop().catch(() => {});
    };
  }, []);
};