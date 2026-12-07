-- Farzanegan Student Podcast Website
-- Run once in Supabase SQL Editor (project owner / postgres role).

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  title text not null default 'دبیر راهنمای پروژه' check (char_length(trim(title)) between 2 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  number integer not null check (number > 0),
  title text not null check (char_length(trim(title)) between 2 and 180),
  summary text not null default '',
  description text not null default '',
  cover_path text,
  audio_path text,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  class_name text not null check (char_length(trim(class_name)) between 1 and 80),
  role text check (role is null or char_length(role) <= 160),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.podcast_students (
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (podcast_id, student_id)
);

create table if not exists public.podcast_teachers (
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (podcast_id, teacher_id)
);

create table if not exists public.school_settings (
  id smallint primary key default 1 check (id = 1),
  school_name text not null default 'دبیرستان فرزانگان شهرقدس',
  guide_teacher_id uuid references public.teachers(id) on delete set null,
  school_year text not null default '۱۴۰۵–۱۴۰۶',
  intro_text text not null default '',
  logo_path text,
  updated_at timestamptz not null default now()
);

create index if not exists podcasts_public_order_idx on public.podcasts (is_published, position);
create index if not exists podcast_students_student_idx on public.podcast_students (student_id);
create index if not exists podcast_teachers_teacher_idx on public.podcast_teachers (teacher_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists podcasts_set_updated_at on public.podcasts;
create trigger podcasts_set_updated_at before update on public.podcasts
for each row execute function public.set_updated_at();

drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at before update on public.students
for each row execute function public.set_updated_at();

drop trigger if exists teachers_set_updated_at on public.teachers;
create trigger teachers_set_updated_at before update on public.teachers
for each row execute function public.set_updated_at();

drop trigger if exists school_settings_set_updated_at on public.school_settings;
create trigger school_settings_set_updated_at before update on public.school_settings
for each row execute function public.set_updated_at();

-- SECURITY DEFINER avoids recursive RLS checks when this function reads admin_users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.podcasts enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.podcast_students enable row level security;
alter table public.podcast_teachers enable row level security;
alter table public.school_settings enable row level security;

-- Explicit table grants; RLS remains the authority for row-level access.
grant usage on schema public to anon, authenticated;
grant select on public.podcasts, public.students, public.teachers, public.podcast_students, public.podcast_teachers, public.school_settings to anon, authenticated;
grant insert, update, delete on public.podcasts, public.students, public.teachers, public.podcast_students, public.podcast_teachers, public.school_settings to authenticated;

-- No direct policies are created for admin_users. Only the owner / SQL editor manages membership.

drop policy if exists "Public can read published podcasts" on public.podcasts;
create policy "Public can read published podcasts" on public.podcasts
for select to anon, authenticated using (is_published = true);
drop policy if exists "Admins can read all podcasts" on public.podcasts;
create policy "Admins can read all podcasts" on public.podcasts
for select to authenticated using (public.is_admin());
drop policy if exists "Admins can insert podcasts" on public.podcasts;
create policy "Admins can insert podcasts" on public.podcasts
for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update podcasts" on public.podcasts;
create policy "Admins can update podcasts" on public.podcasts
for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete podcasts" on public.podcasts;
create policy "Admins can delete podcasts" on public.podcasts
for delete to authenticated using (public.is_admin());

-- Student names/classes and teacher names are intentionally public-facing directory content.
 drop policy if exists "Public can read students" on public.students;
create policy "Public can read students" on public.students for select to anon, authenticated using (true);
drop policy if exists "Admins can insert students" on public.students;
create policy "Admins can insert students" on public.students for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update students" on public.students;
create policy "Admins can update students" on public.students for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete students" on public.students;
create policy "Admins can delete students" on public.students for delete to authenticated using (public.is_admin());

drop policy if exists "Public can read teachers" on public.teachers;
create policy "Public can read teachers" on public.teachers for select to anon, authenticated using (true);
drop policy if exists "Admins can insert teachers" on public.teachers;
create policy "Admins can insert teachers" on public.teachers for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update teachers" on public.teachers;
create policy "Admins can update teachers" on public.teachers for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins can delete teachers" on public.teachers;
create policy "Admins can delete teachers" on public.teachers for delete to authenticated using (public.is_admin());

drop policy if exists "Public can read podcast credits" on public.podcast_students;
create policy "Public can read podcast credits" on public.podcast_students
for select to anon, authenticated using (
  exists (select 1 from public.podcasts p where p.id = podcast_id and p.is_published = true)
);
drop policy if exists "Admins can read all podcast credits" on public.podcast_students;
create policy "Admins can read all podcast credits" on public.podcast_students
for select to authenticated using (public.is_admin());
drop policy if exists "Admins can insert podcast credits" on public.podcast_students;
create policy "Admins can insert podcast credits" on public.podcast_students
for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can delete podcast credits" on public.podcast_students;
create policy "Admins can delete podcast credits" on public.podcast_students
for delete to authenticated using (public.is_admin());

drop policy if exists "Public can read podcast teacher credits" on public.podcast_teachers;
create policy "Public can read podcast teacher credits" on public.podcast_teachers
for select to anon, authenticated using (
  exists (select 1 from public.podcasts p where p.id = podcast_id and p.is_published = true)
);
drop policy if exists "Admins can read all podcast teacher credits" on public.podcast_teachers;
create policy "Admins can read all podcast teacher credits" on public.podcast_teachers
for select to authenticated using (public.is_admin());
drop policy if exists "Admins can insert podcast teacher credits" on public.podcast_teachers;
create policy "Admins can insert podcast teacher credits" on public.podcast_teachers
for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can delete podcast teacher credits" on public.podcast_teachers;
create policy "Admins can delete podcast teacher credits" on public.podcast_teachers
for delete to authenticated using (public.is_admin());

drop policy if exists "Public can read school settings" on public.school_settings;
create policy "Public can read school settings" on public.school_settings for select to anon, authenticated using (true);
drop policy if exists "Admins can insert school settings" on public.school_settings;
create policy "Admins can insert school settings" on public.school_settings for insert to authenticated with check (public.is_admin());
drop policy if exists "Admins can update school settings" on public.school_settings;
create policy "Admins can update school settings" on public.school_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public-read / admin-write media buckets. The private Supabase service-role key is never used by the browser.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('podcast-audio', 'podcast-audio', true, 104857600, array['audio/mpeg', 'audio/mp3']),
  ('podcast-covers', 'podcast-covers', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('school-assets', 'school-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view school media" on storage.objects;
create policy "Public can view school media" on storage.objects
for select to anon, authenticated using (bucket_id in ('podcast-audio', 'podcast-covers', 'school-assets'));
drop policy if exists "Admins can upload school media" on storage.objects;
create policy "Admins can upload school media" on storage.objects
for insert to authenticated with check (bucket_id in ('podcast-audio', 'podcast-covers', 'school-assets') and public.is_admin());
drop policy if exists "Admins can update school media" on storage.objects;
create policy "Admins can update school media" on storage.objects
for update to authenticated using (bucket_id in ('podcast-audio', 'podcast-covers', 'school-assets') and public.is_admin())
with check (bucket_id in ('podcast-audio', 'podcast-covers', 'school-assets') and public.is_admin());
drop policy if exists "Admins can delete school media" on storage.objects;
create policy "Admins can delete school media" on storage.objects
for delete to authenticated using (bucket_id in ('podcast-audio', 'podcast-covers', 'school-assets') and public.is_admin());

-- Initial content: first episode details were supplied for this project.
insert into public.teachers (id, full_name, title)
values
('10000000-0000-4000-8000-000000000001', 'نام دبیر راهنما', 'دبیر راهنمای پروژه'),
('10000000-0000-4000-8000-000000000002', 'خانم بختیاری', 'دبیر مطالعات')
on conflict (id) do update set full_name = excluded.full_name, title = excluded.title;

insert into public.podcasts (id, slug, number, title, summary, description, audio_path, duration_seconds, position, is_published)
values
('20000000-0000-4000-8000-000000000001', 'podcast-1', 1, 'کمال‌گرا نباش؛ عمل‌گرا باش', 'موضوع این قسمت: کمال‌گرایی و عمل‌گرایی.', 'نخستین پادکست پروژه با موضوع «کمال‌گرا نباش؛ عمل‌گرا باش»، با مشارکت نازنین زهرا اقبالی از پایه یازدهم ریاضی.', '/audio/podcast-01.mp3', 166, 1, true),
('20000000-0000-4000-8000-000000000002', 'podcast-2', 2, 'اخبار فرزانگان', 'گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان با همراهی خانم بختیاری، دبیر مطالعات.', 'در این قسمت از «اخبار فرزانگان»، گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان توسط خانم بختیاری، دبیر مطالعات، ارائه می‌شود.', '/audio/podcast-02.mp3', 106, 2, true),
('20000000-0000-4000-8000-000000000003', 'podcast-3', 3, 'سخن مدیرمسئول', 'روایتی با موضوع سخن مدیرمسئول، با مشارکت ساغر حداد از پایه یازدهم ریاضی.', 'در این قسمت با عنوان «سخن مدیرمسئول»، ساغر حداد از پایه یازدهم ریاضی روایت سوم پروژه را ارائه می‌کند.', '/audio/podcast-03.mp3', 165, 3, true)
on conflict (id) do update set
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  audio_path = excluded.audio_path,
  duration_seconds = excluded.duration_seconds,
  position = excluded.position,
  is_published = excluded.is_published;

-- Remove only the previous fixed demo student records, then insert the supplied participant.
delete from public.podcast_students
where student_id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000004'
);
delete from public.students
where id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000004'
);

insert into public.students (id, full_name, class_name, role)
values ('30000000-0000-4000-8000-000000000001', 'نازنین زهرا اقبالی', 'یازدهم ریاضی', null)
on conflict (id) do update set
  full_name = excluded.full_name,
  class_name = excluded.class_name,
  role = excluded.role;

insert into public.students (id, full_name, class_name, role)
values ('30000000-0000-4000-8000-000000000002', 'هستی سلیمانی‌فر', 'یازدهم تجربی', null)
on conflict (id) do update set
  full_name = excluded.full_name,
  class_name = excluded.class_name,
  role = excluded.role;

insert into public.students (id, full_name, class_name, role)
values ('30000000-0000-4000-8000-000000000003', 'ساغر حداد', 'یازدهم ریاضی', null)
on conflict (id) do update set
  full_name = excluded.full_name,
  class_name = excluded.class_name,
  role = excluded.role;

insert into public.podcast_students (podcast_id, student_id)
values
('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001'),
('20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002'),
('20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000003')
on conflict do nothing;

insert into public.podcast_teachers (podcast_id, teacher_id)
values ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002')
on conflict do nothing;

insert into public.school_settings (id, school_name, guide_teacher_id, school_year, intro_text)
values (1, 'دبیرستان فرزانگان شهرقدس', '10000000-0000-4000-8000-000000000001', '۱۴۰۵–۱۴۰۶', 'این پروژه، فرصتی برای شنیدن صداها و اندیشه‌های دانش‌آموزان است؛ تجربه‌ای برای آموختن روایت‌گری، کار گروهی و تولید محتوای فرهنگی. سه پادکست این مجموعه با نگاه و خلاقیت دانش‌آموزان شکل گرفته‌اند تا تجربه‌ها، پرسش‌ها و ایده‌هایشان را با جامعه مدرسه به اشتراک بگذارند.')
on conflict (id) do nothing;
