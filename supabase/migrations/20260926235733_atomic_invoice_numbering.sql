create or replace function public.next_garage_document_number(p_garage_id uuid, p_kind text default 'invoice')
returns text language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_prefix text; v_number integer;
begin
  if p_kind not in ('invoice','credit') then raise exception 'invalid document kind'; end if;
  insert into public.garage_payment_accounts(garage_id) values(p_garage_id) on conflict(garage_id) do nothing;
  if p_kind='credit' then
    select 'CN',next_credit_number into v_prefix,v_number from public.garage_payment_accounts where garage_id=p_garage_id for update;
    update public.garage_payment_accounts set next_credit_number=v_number+1,updated_at=now() where garage_id=p_garage_id;
  else
    select invoice_prefix,next_number into v_prefix,v_number from public.garage_payment_accounts where garage_id=p_garage_id for update;
    update public.garage_payment_accounts set next_number=v_number+1,updated_at=now() where garage_id=p_garage_id;
  end if;
  return v_prefix||'-'||extract(year from current_date)::int||'-'||lpad(v_number::text,6,'0');
end; $$;
revoke all on function public.next_garage_document_number(uuid,text) from public,anon,authenticated;
grant execute on function public.next_garage_document_number(uuid,text) to service_role;
