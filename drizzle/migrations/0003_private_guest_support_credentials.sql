CREATE TABLE public.support_guest_credentials (thread_id uuid PRIMARY KEY REFERENCES public.live_support_threads(id) ON DELETE CASCADE, token_hash text NOT NULL);
GRANT ALL ON public.support_guest_credentials TO service_role;
ALTER TABLE public.support_guest_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.support_guest_credentials FROM anon, authenticated;
DROP POLICY IF EXISTS "Owners can view thread messages" ON public.live_support_messages;
DROP POLICY IF EXISTS "Users can create live support messages" ON public.live_support_messages;
DROP POLICY IF EXISTS "Anyone can create live support threads" ON public.live_support_threads;
REVOKE ALL ON public.live_support_messages FROM anon;
REVOKE ALL ON public.live_support_threads FROM anon;
GRANT SELECT, INSERT ON public.live_support_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.live_support_threads TO authenticated;
GRANT ALL ON public.live_support_messages, public.live_support_threads TO service_role;
CREATE POLICY "Owners can view thread messages" ON public.live_support_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.live_support_threads t WHERE t.id = thread_id AND t.user_id = (SELECT auth.uid())));
CREATE POLICY "Users can create live support messages" ON public.live_support_messages FOR INSERT TO authenticated WITH CHECK (role = 'user' AND EXISTS (SELECT 1 FROM public.live_support_threads t WHERE t.id = thread_id AND t.user_id = (SELECT auth.uid())));
CREATE POLICY "Users create own support threads" ON public.live_support_threads FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.can_access_support_thread(p_thread_id uuid, p_guest_token text DEFAULT NULL)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, extensions AS $$
  SELECT EXISTS (SELECT 1 FROM public.live_support_threads t WHERE t.id = p_thread_id AND (
    (auth.uid() IS NOT NULL AND (t.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role)))
    OR (auth.uid() IS NULL AND t.user_id IS NULL AND p_guest_token ~ '^[0-9a-f]{64}$' AND EXISTS (
      SELECT 1 FROM public.support_guest_credentials c WHERE c.thread_id = t.id AND c.token_hash = encode(digest(p_guest_token, 'sha256'), 'hex')))
  ));
$$;
CREATE OR REPLACE FUNCTION public.open_support_thread(p_device_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE tid uuid; secret text; caller uuid := auth.uid();
BEGIN
  IF p_device_id IS NULL OR length(p_device_id) > 200 THEN RAISE EXCEPTION 'Invalid device identifier'; END IF;
  IF caller IS NOT NULL THEN
    SELECT id INTO tid FROM public.live_support_threads WHERE user_id = caller ORDER BY created_at DESC LIMIT 1;
  END IF;
  IF tid IS NULL THEN
    INSERT INTO public.live_support_threads(device_id, user_id) VALUES(p_device_id, caller) RETURNING id INTO tid;
    IF caller IS NULL THEN
      secret := encode(gen_random_bytes(32), 'hex');
      INSERT INTO public.support_guest_credentials(thread_id,token_hash) VALUES(tid, encode(digest(secret,'sha256'),'hex'));
    END IF;
  END IF;
  RETURN jsonb_build_object('id',tid,'guest_token',secret);
END;
$$;
CREATE OR REPLACE FUNCTION public.read_support_messages(p_thread_id uuid, p_guest_token text DEFAULT NULL)
RETURNS SETOF public.live_support_messages LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.can_access_support_thread(p_thread_id,p_guest_token) THEN RAISE EXCEPTION 'Conversation access denied' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT * FROM (SELECT * FROM public.live_support_messages WHERE thread_id = p_thread_id ORDER BY created_at DESC LIMIT 100) m ORDER BY m.created_at;
END;
$$;
REVOKE ALL ON FUNCTION public.can_access_support_thread(uuid,text), public.open_support_thread(text), public.read_support_messages(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_access_support_thread(uuid,text), public.open_support_thread(text), public.read_support_messages(uuid,text) TO anon, authenticated, service_role;