CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, phone, province, district, address)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'first_name',''), COALESCE(NEW.raw_user_meta_data->>'last_name',''), NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone',''), COALESCE(NEW.raw_user_meta_data->>'province',''), COALESCE(NEW.raw_user_meta_data->>'district',''), COALESCE(NEW.raw_user_meta_data->>'address',''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;