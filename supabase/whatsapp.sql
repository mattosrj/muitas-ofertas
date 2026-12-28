CREATE TABLE public.mo_whatsapp AS SELECT id AS produto_id FROM public.produtos WITH NO DATA;
ALTER TABLE public.mo_whatsapp
  ADD PRIMARY KEY (produto_id),
  ADD FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE CASCADE,
  ADD COLUMN enviado_em timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.mo_whatsapp ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mo_whatsapp FROM PUBLIC,anon,authenticated;
GRANT SELECT, DELETE ON public.mo_whatsapp TO authenticated;
GRANT INSERT(produto_id) ON public.mo_whatsapp TO authenticated;
CREATE POLICY somente_admin ON public.mo_whatsapp TO authenticated
  USING (EXISTS (SELECT 1 FROM public.perfis WHERE id=(SELECT auth.uid()) AND papel='admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.perfis WHERE id=(SELECT auth.uid()) AND papel='admin')
    AND EXISTS (SELECT 1 FROM public.produtos WHERE id=produto_id AND publicado));
CREATE FUNCTION public.mo_limpar_envio() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  DELETE FROM public.mo_whatsapp WHERE produto_id=OLD.id;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.mo_limpar_envio() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER mo_nova_publicacao AFTER UPDATE ON public.produtos FOR EACH ROW
  WHEN (OLD.publicado IS DISTINCT FROM NEW.publicado OR OLD.link IS DISTINCT FROM NEW.link OR OLD.preco IS DISTINCT FROM NEW.preco)
  EXECUTE FUNCTION public.mo_limpar_envio();
NOTIFY pgrst, 'reload schema';
