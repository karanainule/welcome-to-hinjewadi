begin;

create table public.poll_options (
  id text primary key,
  label text not null unique,
  vote_count bigint not null default 0 check (vote_count >= 0)
);

insert into public.poll_options (id, label) values
  ('traffic', 'Traffic & commute'),
  ('roads', 'Roads & potholes'),
  ('water', 'Water supply'),
  ('network', 'Network issues'),
  ('rent', 'Rent & deposits'),
  ('dust', 'Dust & construction');

create table public.poll_votes (
  voter_id uuid primary key references auth.users(id) on delete cascade,
  option_id text not null references public.poll_options(id)
);
create index poll_votes_option_idx on public.poll_votes(option_id);

-- Explicit even when the dashboard enables RLS on creation.
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

-- No automatic Data API grants required. Only aggregate rows are readable
-- for Realtime. poll_votes deliberately has no policies (default deny).
revoke all privileges on table public.poll_options, public.poll_votes
  from public, anon, authenticated, service_role;
grant usage on schema public to anon, authenticated;
grant select on table public.poll_options to anon, authenticated;
create policy read_poll_options on public.poll_options
  for select to anon, authenticated using (true);

-- Row-level arithmetic serializes concurrent increments. Cascaded deletes also fire this trigger.
create function public.adjust_poll_count() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.poll_options set vote_count = vote_count + 1 where id = new.option_id;
  elsif tg_op = 'DELETE' then
    update public.poll_options set vote_count = vote_count - 1 where id = old.option_id;
  else
    raise exception 'Unsupported poll operation';
  end if;
  return null;
end;
$$;

create trigger poll_count_change after insert or delete on public.poll_votes
  for each row execute function public.adjust_poll_count();

-- One consistent snapshot, including only the caller's selection.
create function public.poll_results()
returns table (id text, vote_count bigint, selected boolean)
language sql stable security definer set search_path = ''
as $$
  select o.id, o.vote_count, v.voter_id is not null
  from public.poll_options o
  left join public.poll_votes v on v.option_id = o.id and v.voter_id = auth.uid();
$$;

create function public.cast_poll_vote(p_option text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  voter uuid := auth.uid();
begin
  if voter is null or (auth.jwt() ->> 'is_anonymous') is distinct from 'true' then
    raise exception 'Anonymous session required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.poll_options where id = p_option) then
    raise exception 'Invalid option' using errcode = '22023';
  end if;
  insert into public.poll_votes (voter_id, option_id) values (voter, p_option)
    on conflict (voter_id) do nothing;
end;
$$;

create function public.undo_poll_vote() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  voter uuid := auth.uid();
begin
  if voter is null or (auth.jwt() ->> 'is_anonymous') is distinct from 'true' then
    raise exception 'Anonymous session required' using errcode = '42501';
  end if;
  delete from public.poll_votes where voter_id = voter;
end;
$$;

-- Function defaults are independent of table grants. The trigger is internal.
revoke all privileges on function public.adjust_poll_count(), public.poll_results(),
  public.cast_poll_vote(text), public.undo_poll_vote() from public, anon, authenticated, service_role;
grant execute on function public.poll_results() to anon, authenticated;
grant execute on function public.cast_poll_vote(text), public.undo_poll_vote() to authenticated;

-- Never publish poll_votes, including DELETE payloads.
alter publication supabase_realtime add table public.poll_options;

commit;
