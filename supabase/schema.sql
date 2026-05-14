-- ============================================================
-- BARBERS
-- ============================================================
create table barbers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  bio           text,
  role          text not null check (role in ('professional', 'apprentice')),
  avatar_url    text,
  is_active     boolean not null default true,
  display_order int not null default 0
);

alter table barbers enable row level security;

create policy "public read active barbers"
  on barbers for select using (is_active = true);

create policy "admin full access barbers"
  on barbers for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- SERVICES
-- ============================================================
create table services (
  id               uuid primary key default gen_random_uuid(),
  barber_id        uuid not null references barbers(id) on delete cascade,
  name             text not null,
  description      text,
  duration_minutes int not null,
  price            numeric(10,2) not null default 0,
  is_free          boolean not null default false,
  is_active        boolean not null default true,
  display_order    int not null default 0
);

alter table services enable row level security;

create policy "public read active services"
  on services for select using (is_active = true);

create policy "admin full access services"
  on services for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- WORKING HOURS
-- ============================================================
create table working_hours (
  id           uuid primary key default gen_random_uuid(),
  barber_id    uuid not null references barbers(id) on delete cascade,
  day_of_week  int not null check (day_of_week between 0 and 6),
  start_time   time not null,
  end_time     time not null,
  is_working   boolean not null default true,
  unique (barber_id, day_of_week)
);

alter table working_hours enable row level security;

create policy "public read working hours"
  on working_hours for select using (true);

create policy "admin full access working hours"
  on working_hours for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- BLOCKED TIMES
-- ============================================================
create table blocked_times (
  id         uuid primary key default gen_random_uuid(),
  barber_id  uuid references barbers(id) on delete cascade,
  start_at   timestamptz not null,
  end_at     timestamptz not null,
  reason     text
);

alter table blocked_times enable row level security;

create policy "public read blocked times"
  on blocked_times for select using (true);

create policy "admin full access blocked times"
  on blocked_times for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- APPOINTMENTS
-- ============================================================
create table appointments (
  id            uuid primary key default gen_random_uuid(),
  barber_id     uuid not null references barbers(id),
  service_id    uuid not null references services(id),
  client_name   text not null,
  client_phone  text not null,
  client_email  text,
  start_at      timestamptz not null,
  end_at        timestamptz not null,
  status        text not null default 'confirmed'
                  check (status in ('confirmed', 'cancelled', 'completed')),
  notes         text,
  created_at    timestamptz not null default now()
);

alter table appointments enable row level security;

create policy "public insert appointments"
  on appointments for insert with check (true);

create policy "public cannot read appointments"
  on appointments for select
  using (auth.role() = 'authenticated');

create policy "admin full access appointments"
  on appointments for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- GALLERY
-- ============================================================
create table gallery_images (
  id            uuid primary key default gen_random_uuid(),
  url           text not null,
  alt_text      text,
  barber_id     uuid references barbers(id) on delete set null,
  display_order int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

alter table gallery_images enable row level security;

create policy "public read active gallery"
  on gallery_images for select using (is_active = true);

create policy "admin full access gallery"
  on gallery_images for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');


-- ============================================================
-- SEED DATA
-- ============================================================
insert into barbers (id, name, bio, role, display_order) values
(
  'b1000000-0000-0000-0000-000000000001',
  'Luka',
  'Profesionalni barber s višegodišnjim iskustvom. Specijaliziran za klasične i moderne stilove, fade tehnike i oblikovanje brade.',
  'professional', 1
),
(
  'b2000000-0000-0000-0000-000000000002',
  'Marko',
  'Mladi barber s entuzijazmom za zanat. Specijaliziran za moderne stilove i fade tehnike.',
  'apprentice', 2
);

insert into services (barber_id, name, description, duration_minutes, price, is_free, display_order) values
('b1000000-0000-0000-0000-000000000001', 'Klasično šišanje', 'Čisto, precizno šišanje prilagođeno obliku glave i željenom stilu.', 30, 15.00, false, 1),
('b1000000-0000-0000-0000-000000000001', 'Fade', 'Postepeni prijelaz od kratke do duže kose. High, mid ili low fade — po dogovoru.', 45, 20.00, false, 2),
('b1000000-0000-0000-0000-000000000001', 'Taper', 'Blagi prijelaz duž strana i vrata. Prirodniji i uredaniji look.', 45, 18.00, false, 3),
('b1000000-0000-0000-0000-000000000001', 'Brada', 'Oblikovanje, uređivanje i trimeranje brade prema želji.', 20, 8.00, false, 4),
('b1000000-0000-0000-0000-000000000001', 'Šišanje + brada', 'Kompletan tretman — šišanje i brada u jednoj posjeti.', 50, 22.00, false, 5),
('b2000000-0000-0000-0000-000000000002', 'Klasično šišanje', 'Čisto, precizno šišanje prilagođeno obliku glave i željenom stilu.', 45, 12.00, false, 1),
('b2000000-0000-0000-0000-000000000002', 'Fade', 'Postepeni prijelaz od kratke do duže kose. High, mid ili low fade — po dogovoru.', 60, 15.00, false, 2);

-- Luka: pon-sub
insert into working_hours (barber_id, day_of_week, start_time, end_time, is_working)
select 'b1000000-0000-0000-0000-000000000001', d, '09:00', '18:00', true
from unnest(array[1,2,3,4,5,6]) as d;
insert into working_hours (barber_id, day_of_week, start_time, end_time, is_working)
values ('b1000000-0000-0000-0000-000000000001', 0, '09:00', '18:00', false);

-- Marko: pon-pet
insert into working_hours (barber_id, day_of_week, start_time, end_time, is_working)
select 'b2000000-0000-0000-0000-000000000002', d, '10:00', '17:00', true
from unnest(array[1,2,3,4,5]) as d;
insert into working_hours (barber_id, day_of_week, start_time, end_time, is_working)
values
  ('b2000000-0000-0000-0000-000000000002', 6, '10:00', '17:00', false),
  ('b2000000-0000-0000-0000-000000000002', 0, '10:00', '17:00', false);

-- Galerija (Unsplash placeholders)
insert into gallery_images (url, alt_text, barber_id, display_order) values
('https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800', 'Klasično šišanje u toku', 'b1000000-0000-0000-0000-000000000001', 1),
('https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800', 'Fade tehnika', 'b1000000-0000-0000-0000-000000000001', 2),
('https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800', 'Uređivanje brade', 'b1000000-0000-0000-0000-000000000001', 3),
('https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800', 'Enterijer salona', null, 4),
('https://images.unsplash.com/photo-1622296089863-eb7fc530daa8?w=800', 'Barber alati', null, 5),
('https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800', 'Moderna frizura', null, 6);
