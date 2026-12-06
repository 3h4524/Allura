-- Create the shared guest account used for trying the login experience.
-- The login form accepts `guest` as an alias for this Auth email.

do $$
declare
  guest_id uuid;
begin
  select id into guest_id
  from auth.users
  where lower(trim(email)) = 'guest@allura.dev'
  limit 1;

  if guest_id is null then
    guest_id := gen_random_uuid();

    insert into auth.users (
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    ) values (
      guest_id,
      'authenticated',
      'authenticated',
      'guest@allura.dev',
      crypt('guest@123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Guest"}'::jsonb,
      now(),
      now()
    );
  else
    update auth.users
    set encrypted_password = crypt('guest@123', gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
    where id = guest_id;
  end if;

  insert into public.profiles (id, full_name, email, is_admin)
  values (guest_id, 'Guest', 'guest@allura.dev', false)
  on conflict (id) do update
  set full_name = excluded.full_name,
      email = excluded.email,
      is_admin = false;
end;
$$;
