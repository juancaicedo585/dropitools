-- Run this in Supabase SQL Editor to auto-create profiles on signup
-- and to set up the admin user

-- 1. Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, role, active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'client'),
    true
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Admin can read all profiles
create policy "admin lee todos los perfiles"
  on profiles for select
  using (
    auth.uid() in (select id from profiles where role = 'admin')
  );

-- 3. Admin can update all profiles  
create policy "admin actualiza perfiles"
  on profiles for update
  using (
    auth.uid() in (select id from profiles where role = 'admin')
  );

-- 4. Admin can read all products
create policy "admin lee productos"
  on products for select
  using (
    auth.uid() in (select id from profiles where role = 'admin')
  );

-- 5. Admin can read all gastos
create policy "admin lee gastos"
  on gastos for select
  using (
    auth.uid() in (select id from profiles where role = 'admin')
  );
