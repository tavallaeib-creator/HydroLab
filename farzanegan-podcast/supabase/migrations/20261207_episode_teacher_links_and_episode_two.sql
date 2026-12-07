-- Apply this migration only when schema.sql was applied before the second episode update.
-- Safe to run more than once.

create table if not exists public.podcast_teachers (
  podcast_id uuid not null references public.podcasts(id) on delete cascade,
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (podcast_id, teacher_id)
);

create index if not exists podcast_teachers_teacher_idx on public.podcast_teachers (teacher_id);
alter table public.podcast_teachers enable row level security;
grant select on public.podcast_teachers to anon, authenticated;
grant insert, delete on public.podcast_teachers to authenticated;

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

insert into public.teachers (id, full_name, title)
values ('10000000-0000-4000-8000-000000000002', 'خانم بختیاری', 'دبیر مطالعات')
on conflict (id) do update set full_name = excluded.full_name, title = excluded.title;

insert into public.podcasts (id, slug, number, title, summary, description, audio_path, duration_seconds, position, is_published)
values (
  '20000000-0000-4000-8000-000000000002',
  'podcast-2',
  2,
  'اخبار فرزانگان',
  'گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان با همراهی خانم بختیاری، دبیر مطالعات.',
  'در این قسمت از «اخبار فرزانگان»، گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان توسط خانم بختیاری، دبیر مطالعات، ارائه می‌شود.',
  '/audio/podcast-02.mp3',
  106,
  2,
  true
)
on conflict (id) do update set
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  audio_path = excluded.audio_path,
  duration_seconds = excluded.duration_seconds,
  position = excluded.position,
  is_published = excluded.is_published;

insert into public.students (id, full_name, class_name, role)
values ('30000000-0000-4000-8000-000000000002', 'هستی سلیمانی‌فر', 'یازدهم تجربی', null)
on conflict (id) do update set
  full_name = excluded.full_name,
  class_name = excluded.class_name,
  role = excluded.role;

insert into public.podcast_students (podcast_id, student_id)
values ('20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002')
on conflict do nothing;

insert into public.podcast_teachers (podcast_id, teacher_id)
values ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002')
on conflict do nothing;
