-- Episode 3: manager-in-chief message.
-- Safe to run more than once after supabase/schema.sql and earlier migrations.

insert into public.podcasts (
  id, slug, number, title, summary, description,
  audio_path, duration_seconds, position, is_published
)
values (
  '20000000-0000-4000-8000-000000000003',
  'podcast-3',
  3,
  'سخن مدیرمسئول',
  'روایتی با موضوع سخن مدیرمسئول، با مشارکت ساغر حداد از پایه یازدهم ریاضی.',
  'در این قسمت با عنوان «سخن مدیرمسئول»، ساغر حداد از پایه یازدهم ریاضی روایت سوم پروژه را ارائه می‌کند.',
  '/audio/podcast-03.mp3',
  165,
  3,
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
values (
  '30000000-0000-4000-8000-000000000003',
  'ساغر حداد',
  'یازدهم ریاضی',
  null
)
on conflict (id) do update set
  full_name = excluded.full_name,
  class_name = excluded.class_name,
  role = excluded.role;

insert into public.podcast_students (podcast_id, student_id)
values (
  '20000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000003'
)
on conflict do nothing;
