create or replace function public.create_garage_invoice(
  p_garage_id uuid,
  p_job_id uuid,
  p_quote_id uuid,
  p_customer_id uuid,
  p_vehicle_id uuid,
  p_description text,
  p_customer_notes text,
  p_internal_notes text,
  p_due_date date,
  p_customer_name_snapshot text,
  p_customer_email_snapshot text,
  p_customer_phone_snapshot text,
  p_vehicle_snapshot text,
  p_garage_details_snapshot text,
  p_lines jsonb,
  p_actor_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_invoice_id uuid := gen_random_uuid();
  v_invoice_number text;
  v_line jsonb;
  v_qty numeric;
  v_up integer;
  v_discount integer;
  v_vat_rate integer;
  v_net integer;
  v_vat integer;
  v_gross integer;
  v_net_total integer := 0;
  v_vat_total integer := 0;
  v_gross_total integer := 0;
  v_desc text;
begin
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'at least one invoice line is required';
  end if;

  v_invoice_number := public.next_garage_document_number(p_garage_id, 'invoice');

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_desc := nullif(trim(v_line->>'description'), '');
    if v_desc is null then raise exception 'invoice line description is required'; end if;
    v_qty := coalesce(nullif(v_line->>'quantity','')::numeric, 1);
    v_up := coalesce(nullif(v_line->>'unitPriceMinor','')::integer, 0);
    v_discount := coalesce(nullif(v_line->>'discountMinor','')::integer, 0);
    v_vat_rate := coalesce(nullif(v_line->>'vatRateBasisPoints','')::integer, 2000);
    if v_qty <= 0 or v_up < 0 or v_discount < 0 or v_vat_rate < 0 or v_vat_rate > 10000 then
      raise exception 'invalid invoice line values';
    end if;
    v_net := round(v_qty * v_up)::integer - v_discount;
    if v_net < 0 then raise exception 'discount exceeds line value'; end if;
    v_vat := round(v_net * v_vat_rate / 10000.0)::integer;
    v_gross := v_net + v_vat;
    v_net_total := v_net_total + v_net;
    v_vat_total := v_vat_total + v_vat;
    v_gross_total := v_gross_total + v_gross;
  end loop;

  insert into public.invoices (
    id, garage_id, invoice_number, job_id, quote_id, customer_id, vehicle_id,
    status, customer_name_snapshot, customer_email_snapshot, customer_phone_snapshot,
    vehicle_snapshot, garage_details_snapshot, net_total_minor, vat_total_minor,
    gross_total_minor, amount_paid_minor, balance_due_minor, description,
    customer_notes, internal_notes, due_date, created_by
  ) values (
    v_invoice_id, p_garage_id, v_invoice_number, p_job_id, p_quote_id, p_customer_id, p_vehicle_id,
    'draft', p_customer_name_snapshot, p_customer_email_snapshot, p_customer_phone_snapshot,
    p_vehicle_snapshot, p_garage_details_snapshot, v_net_total, v_vat_total,
    v_gross_total, 0, v_gross_total, coalesce(p_description,''), p_customer_notes,
    p_internal_notes, p_due_date, p_actor_user_id
  );

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_qty := coalesce(nullif(v_line->>'quantity','')::numeric, 1);
    v_up := coalesce(nullif(v_line->>'unitPriceMinor','')::integer, 0);
    v_discount := coalesce(nullif(v_line->>'discountMinor','')::integer, 0);
    v_vat_rate := coalesce(nullif(v_line->>'vatRateBasisPoints','')::integer, 2000);
    v_net := round(v_qty * v_up)::integer - v_discount;
    v_vat := round(v_net * v_vat_rate / 10000.0)::integer;
    v_gross := v_net + v_vat;
    insert into public.invoice_line_items (
      garage_id, invoice_id, line_type, source_labour_id, source_part_id,
      source_quote_line_id, description, quantity, unit, unit_price_minor,
      discount_minor, vat_rate_basis_points, net_total_minor, vat_total_minor,
      gross_total_minor, display_order
    ) values (
      p_garage_id, v_invoice_id, coalesce(v_line->>'lineType','service'),
      nullif(v_line->>'sourceLabourId','')::uuid,
      nullif(v_line->>'sourcePartId','')::uuid,
      nullif(v_line->>'sourceQuoteLineId','')::uuid,
      trim(v_line->>'description'), v_qty, coalesce(v_line->>'unit','each'), v_up,
      v_discount, v_vat_rate, v_net, v_vat, v_gross,
      coalesce(nullif(v_line->>'displayOrder','')::integer,0)
    );
  end loop;

  insert into public.invoice_events (garage_id, invoice_id, actor_user_id, event_type, safe_metadata)
  values (p_garage_id, v_invoice_id, p_actor_user_id, 'draft_created',
    jsonb_build_object('invoice_number', v_invoice_number));

  return jsonb_build_object(
    'id', v_invoice_id,
    'invoiceNumber', v_invoice_number,
    'netTotalMinor', v_net_total,
    'vatTotalMinor', v_vat_total,
    'grossTotalMinor', v_gross_total
  );
end;
$$;

create or replace function public.update_garage_invoice_lines(
  p_garage_id uuid,
  p_invoice_id uuid,
  p_lines jsonb,
  p_actor_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_invoice public.invoices%rowtype;
  v_line jsonb;
  v_qty numeric;
  v_up integer;
  v_discount integer;
  v_vat_rate integer;
  v_net integer;
  v_vat integer;
  v_gross integer;
  v_net_total integer := 0;
  v_vat_total integer := 0;
  v_gross_total integer := 0;
begin
  select * into v_invoice from public.invoices
    where id=p_invoice_id and garage_id=p_garage_id for update;
  if not found then raise exception 'invoice not found'; end if;
  if v_invoice.status <> 'draft' then raise exception 'only draft invoices can be edited'; end if;
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines)=0 then
    raise exception 'at least one invoice line is required';
  end if;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    if nullif(trim(v_line->>'description'),'') is null then raise exception 'invoice line description is required'; end if;
    v_qty := coalesce(nullif(v_line->>'quantity','')::numeric,1);
    v_up := coalesce(nullif(v_line->>'unitPriceMinor','')::integer,0);
    v_discount := coalesce(nullif(v_line->>'discountMinor','')::integer,0);
    v_vat_rate := coalesce(nullif(v_line->>'vatRateBasisPoints','')::integer,2000);
    if v_qty <= 0 or v_up < 0 or v_discount < 0 or v_vat_rate < 0 or v_vat_rate > 10000 then
      raise exception 'invalid invoice line values';
    end if;
    v_net := round(v_qty*v_up)::integer-v_discount;
    if v_net < 0 then raise exception 'discount exceeds line value'; end if;
    v_vat := round(v_net*v_vat_rate/10000.0)::integer;
    v_gross := v_net+v_vat;
    v_net_total := v_net_total+v_net;
    v_vat_total := v_vat_total+v_vat;
    v_gross_total := v_gross_total+v_gross;
  end loop;

  delete from public.invoice_line_items where invoice_id=p_invoice_id and garage_id=p_garage_id;

  for v_line in select value from jsonb_array_elements(p_lines)
  loop
    v_qty := coalesce(nullif(v_line->>'quantity','')::numeric,1);
    v_up := coalesce(nullif(v_line->>'unitPriceMinor','')::integer,0);
    v_discount := coalesce(nullif(v_line->>'discountMinor','')::integer,0);
    v_vat_rate := coalesce(nullif(v_line->>'vatRateBasisPoints','')::integer,2000);
    v_net := round(v_qty*v_up)::integer-v_discount;
    v_vat := round(v_net*v_vat_rate/10000.0)::integer;
    v_gross := v_net+v_vat;
    insert into public.invoice_line_items (
      garage_id,invoice_id,line_type,source_labour_id,source_part_id,source_quote_line_id,
      description,quantity,unit,unit_price_minor,discount_minor,vat_rate_basis_points,
      net_total_minor,vat_total_minor,gross_total_minor,display_order
    ) values (
      p_garage_id,p_invoice_id,coalesce(v_line->>'lineType','service'),
      nullif(v_line->>'sourceLabourId','')::uuid,nullif(v_line->>'sourcePartId','')::uuid,
      nullif(v_line->>'sourceQuoteLineId','')::uuid,trim(v_line->>'description'),v_qty,
      coalesce(v_line->>'unit','each'),v_up,v_discount,v_vat_rate,v_net,v_vat,v_gross,
      coalesce(nullif(v_line->>'displayOrder','')::integer,0)
    );
  end loop;

  update public.invoices
    set net_total_minor=v_net_total,vat_total_minor=v_vat_total,gross_total_minor=v_gross_total,
        balance_due_minor=greatest(0,v_gross_total-amount_paid_minor),updated_at=now()
    where id=p_invoice_id;

  insert into public.invoice_events (garage_id,invoice_id,actor_user_id,event_type,safe_metadata)
  values (p_garage_id,p_invoice_id,p_actor_user_id,'lines_updated',
    jsonb_build_object('gross_total_minor',v_gross_total));

  return jsonb_build_object('netTotalMinor',v_net_total,'vatTotalMinor',v_vat_total,'grossTotalMinor',v_gross_total);
end;
$$;

create or replace function public.issue_garage_invoice(p_garage_id uuid,p_invoice_id uuid,p_actor_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v public.invoices%rowtype;
begin
  select * into v from public.invoices where id=p_invoice_id and garage_id=p_garage_id for update;
  if not found then raise exception 'invoice not found'; end if;
  if v.status <> 'draft' then raise exception 'only draft invoices can be issued'; end if;
  if v.gross_total_minor <= 0 then raise exception 'invoice total must be positive'; end if;
  update public.invoices set status='issued',issued_at=now(),issue_date=current_date,
    tax_point_date=current_date,updated_at=now() where id=p_invoice_id;
  insert into public.invoice_events(garage_id,invoice_id,actor_user_id,event_type,safe_metadata)
  values(p_garage_id,p_invoice_id,p_actor_user_id,'issued','{}'::jsonb);
  return jsonb_build_object('status','issued');
end; $$;

create or replace function public.void_garage_invoice(
  p_garage_id uuid,p_invoice_id uuid,p_reason text,p_actor_user_id uuid
) returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v public.invoices%rowtype;
begin
  if nullif(trim(p_reason),'') is null then raise exception 'void reason required'; end if;
  select * into v from public.invoices where id=p_invoice_id and garage_id=p_garage_id for update;
  if not found then raise exception 'invoice not found'; end if;
  if v.amount_paid_minor > 0 then raise exception 'paid or partially paid invoices must be refunded/credited, not voided'; end if;
  if v.status='voided' then raise exception 'invoice already voided'; end if;
  update public.invoices set status='voided',voided_at=now(),void_reason=trim(p_reason),
    balance_due_minor=0,updated_at=now() where id=p_invoice_id;
  insert into public.invoice_events(garage_id,invoice_id,actor_user_id,event_type,safe_metadata)
  values(p_garage_id,p_invoice_id,p_actor_user_id,'voided',jsonb_build_object('reason',trim(p_reason)));
  return jsonb_build_object('status','voided');
end; $$;

create or replace function public.create_full_garage_credit_note(
  p_garage_id uuid,p_invoice_id uuid,p_reason text,p_reason_code text,p_notes text,p_actor_user_id uuid
) returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare
  v public.invoices%rowtype;
  v_credit_id uuid := gen_random_uuid();
  v_credit_number text;
begin
  if nullif(trim(p_reason),'') is null then raise exception 'credit reason required'; end if;
  select * into v from public.invoices where id=p_invoice_id and garage_id=p_garage_id for update;
  if not found then raise exception 'invoice not found'; end if;
  if v.status in ('draft','voided','credited') then raise exception 'invoice cannot be credited in status %',v.status; end if;
  if exists(select 1 from public.credit_notes where invoice_id=p_invoice_id and status='issued') then
    raise exception 'an issued credit note already exists for this invoice';
  end if;

  v_credit_number := public.next_garage_document_number(p_garage_id,'credit');

  insert into public.credit_notes(
    id,garage_id,credit_number,invoice_id,customer_id,vehicle_id,reason_code,reason,status,
    net_total_minor,vat_total_minor,gross_total_minor,amount,currency,notes,issued_by,issued_at
  ) values (
    v_credit_id,p_garage_id,v_credit_number,p_invoice_id,v.customer_id,v.vehicle_id,p_reason_code,
    trim(p_reason),'issued',v.net_total_minor,v.vat_total_minor,v.gross_total_minor,
    v.gross_total_minor,v.currency,p_notes,p_actor_user_id,now()
  );

  insert into public.credit_note_line_items(
    garage_id,credit_note_id,description,quantity_milli,unit_price_minor,discount_minor,
    vat_rate_basis_points,net_total_minor,vat_total_minor,gross_total_minor,display_order
  ) values (
    p_garage_id,v_credit_id,'Full credit for invoice '||v.invoice_number,1000,
    v.net_total_minor,0,case when v.net_total_minor>0 then round(v.vat_total_minor*10000.0/v.net_total_minor)::integer else 0 end,
    v.net_total_minor,v.vat_total_minor,v.gross_total_minor,0
  );

  update public.invoices set status='credited',balance_due_minor=0,updated_at=now()
    where id=p_invoice_id;

  insert into public.invoice_events(garage_id,invoice_id,actor_user_id,event_type,safe_metadata)
  values(p_garage_id,p_invoice_id,p_actor_user_id,'credit_note_issued',
    jsonb_build_object('credit_note_id',v_credit_id,'credit_number',v_credit_number,'reason',trim(p_reason)));

  return jsonb_build_object('creditNoteId',v_credit_id,'creditNumber',v_credit_number);
end; $$;

revoke all on function public.create_garage_invoice(uuid,uuid,uuid,uuid,uuid,text,text,text,date,text,text,text,text,text,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.update_garage_invoice_lines(uuid,uuid,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.issue_garage_invoice(uuid,uuid,uuid) from public,anon,authenticated;
revoke all on function public.void_garage_invoice(uuid,uuid,text,uuid) from public,anon,authenticated;
revoke all on function public.create_full_garage_credit_note(uuid,uuid,text,text,text,uuid) from public,anon,authenticated;

grant execute on function public.create_garage_invoice(uuid,uuid,uuid,uuid,uuid,text,text,text,date,text,text,text,text,text,jsonb,uuid) to service_role;
grant execute on function public.update_garage_invoice_lines(uuid,uuid,jsonb,uuid) to service_role;
grant execute on function public.issue_garage_invoice(uuid,uuid,uuid) to service_role;
grant execute on function public.void_garage_invoice(uuid,uuid,text,uuid) to service_role;
grant execute on function public.create_full_garage_credit_note(uuid,uuid,text,text,text,uuid) to service_role;
