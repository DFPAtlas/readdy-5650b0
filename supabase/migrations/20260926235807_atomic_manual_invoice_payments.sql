create or replace function public.record_manual_invoice_payment(
 p_garage_id uuid,p_invoice_id uuid,p_amount_minor integer,p_method text,p_reference text,p_notes text,p_actor_user_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare v_invoice public.invoices%rowtype; v_payment_id uuid:=gen_random_uuid(); v_new_paid integer; v_new_balance integer; v_new_status text;
begin
 if p_amount_minor is null or p_amount_minor<=0 then raise exception 'payment amount must be positive'; end if;
 select * into v_invoice from public.invoices where id=p_invoice_id and garage_id=p_garage_id for update;
 if not found then raise exception 'invoice not found'; end if;
 if v_invoice.status in ('voided','paid','credited') then raise exception 'invoice cannot accept payment in status %',v_invoice.status; end if;
 if p_amount_minor>v_invoice.balance_due_minor then raise exception 'payment exceeds outstanding balance'; end if;
 v_new_paid:=v_invoice.amount_paid_minor+p_amount_minor; v_new_balance:=v_invoice.balance_due_minor-p_amount_minor;
 v_new_status:=case when v_new_balance=0 then 'paid' else 'partially_paid' end;
 insert into public.payments(id,garage_id,invoice_id,customer_id,amount,currency,method,status,provider,reference,notes,received_at,recorded_by,confirmed_at,confirmed_by)
 values(v_payment_id,p_garage_id,p_invoice_id,v_invoice.customer_id,p_amount_minor,v_invoice.currency,p_method,'confirmed','manual',p_reference,p_notes,now(),p_actor_user_id,now(),p_actor_user_id);
 insert into public.payment_allocations(garage_id,payment_id,invoice_id,amount_minor) values(p_garage_id,v_payment_id,p_invoice_id,p_amount_minor);
 update public.invoices set amount_paid_minor=v_new_paid,balance_due_minor=v_new_balance,status=v_new_status,paid_at=case when v_new_balance=0 then now() else paid_at end,updated_at=now() where id=p_invoice_id;
 insert into public.invoice_events(garage_id,invoice_id,actor_user_id,event_type,safe_metadata) values(p_garage_id,p_invoice_id,p_actor_user_id,'payment_received',jsonb_build_object('amount_minor',p_amount_minor,'method',p_method,'manual',true));
 return jsonb_build_object('paymentId',v_payment_id,'status',v_new_status,'newBalance',v_new_balance);
end; $$;
revoke all on function public.record_manual_invoice_payment(uuid,uuid,integer,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.record_manual_invoice_payment(uuid,uuid,integer,text,text,text,uuid) to service_role;
