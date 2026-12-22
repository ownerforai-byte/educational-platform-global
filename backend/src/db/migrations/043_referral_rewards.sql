-- Snapshots are only recorded for new, fully paid referrals.
alter table public.referrals
  alter column reward_sparks set default 100,
  add column if not exists sender_email text,
  add column if not exists receiver_email text;

-- A null sender can only finish an existing signup reservation after login.
-- Both wallet updates and receipts commit together with the status change.
create or replace function public.register_referral(
  p_receiver text, p_sender text, p_code text, p_verified boolean
) returns text language plpgsql security invoker set search_path = '' as $$
declare
  claim public.referrals%rowtype;
  inviter text;
  recipient text;
begin
  if p_sender is not null then
    if p_sender = p_receiver or nullif(p_code, '') is null then
      raise exception 'Invalid referral';
    end if;
    insert into public.referrals(referrer_user_id, referred_user_id, code, reward_sparks, status)
      values (p_sender, p_receiver, p_code, 100, 'PENDING')
      on conflict (referred_user_id) do nothing;
    if not found then return 'already_claimed'; end if;
  end if;

  select * into claim from public.referrals
    where referred_user_id = p_receiver and status = 'PENDING' for update;
  if not found then return 'no_code'; end if;
  if p_verified is not true then return 'pending'; end if;

  perform id from public.profiles where id in (claim.referrer_user_id, p_receiver)
    order by id for update;
  select email into inviter from public.profiles where id = claim.referrer_user_id;
  select email into recipient from public.profiles where id = p_receiver;
  if nullif(trim(inviter), '') is null or nullif(trim(recipient), '') is null
     or lower(trim(inviter)) = lower(trim(recipient)) then
    raise exception 'Two distinct referral profiles are required';
  end if;
  update public.profiles set credits = coalesce(credits, 0) + claim.reward_sparks
    where id in (claim.referrer_user_id, p_receiver);
  update public.profiles set referred_by_user_id = claim.referrer_user_id where id = p_receiver;
  insert into public.credit_transactions(user_id, amount, type, reason) values
    (claim.referrer_user_id, claim.reward_sparks, 'GRANT', 'Referral reward - friend joined'),
    (p_receiver, claim.reward_sparks, 'GRANT', 'Referral reward - welcome bonus');
  update public.referrals set status = 'REWARDED', sender_email = inviter,
    receiver_email = recipient, created_at = now() where id = claim.id;
  return 'rewarded';
end;
$$;
revoke all on function public.register_referral(text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.register_referral(text,text,text,boolean) to service_role;
