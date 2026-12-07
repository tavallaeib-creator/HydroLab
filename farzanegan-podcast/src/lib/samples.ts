import type { SiteData } from '../types'

export const sampleData: SiteData = {
  podcasts: [
    {
      id: 'sample-podcast-1', slug: 'podcast-1', number: 1,
      title: 'کمال‌گرا نباش؛ عمل‌گرا باش',
      summary: 'موضوع این قسمت: کمال‌گرایی و عمل‌گرایی.',
      description: 'نخستین پادکست پروژه با موضوع «کمال‌گرا نباش؛ عمل‌گرا باش»، با مشارکت نازنین زهرا اقبالی از پایه یازدهم ریاضی.',
      cover_path: null, audio_path: '/audio/podcast-01.mp3', duration_seconds: 166, position: 1, is_published: true, teacherIds: [],
    },
    {
      id: 'sample-podcast-2', slug: 'podcast-2', number: 2,
      title: 'اخبار فرزانگان',
      summary: 'گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان با همراهی خانم بختیاری، دبیر مطالعات.',
      description: 'در این قسمت از «اخبار فرزانگان»، گزارشی از آموزش کمک‌های اولیه به دانش‌آموزان توسط خانم بختیاری، دبیر مطالعات، ارائه می‌شود.',
      cover_path: null, audio_path: '/audio/podcast-02.mp3', duration_seconds: 106, position: 2, is_published: true, teacherIds: ['sample-teacher-2'],
    },
    {
      id: 'sample-podcast-3', slug: 'podcast-3', number: 3,
      title: 'سخن مدیرمسئول',
      summary: 'روایتی با موضوع سخن مدیرمسئول، با مشارکت ساغر حداد از پایه یازدهم ریاضی.',
      description: 'در این قسمت با عنوان «سخن مدیرمسئول»، ساغر حداد از پایه یازدهم ریاضی روایت سوم پروژه را ارائه می‌کند.',
      cover_path: null, audio_path: '/audio/podcast-03.mp3', duration_seconds: 165, position: 3, is_published: true, teacherIds: [],
    },
  ],
  students: [
    { id: 'sample-student-1', full_name: 'نازنین زهرا اقبالی', class_name: 'یازدهم ریاضی', role: null, podcastIds: ['sample-podcast-1'] },
    { id: 'sample-student-2', full_name: 'هستی سلیمانی‌فر', class_name: 'یازدهم تجربی', role: null, podcastIds: ['sample-podcast-2'] },
    { id: 'sample-student-3', full_name: 'ساغر حداد', class_name: 'یازدهم ریاضی', role: null, podcastIds: ['sample-podcast-3'] },
  ],
  teachers: [
    { id: 'sample-teacher-1', full_name: 'خانم سهیلا تباشیر', title: 'دبیر راهنمای پروژه' },
    { id: 'sample-teacher-2', full_name: 'خانم بختیاری', title: 'دبیر مطالعات' },
  ],
  settings: {
    id: 1,
    school_name: 'دبیرستان فرزانگان شهرقدس',
    guide_teacher_id: 'sample-teacher-1',
    school_year: '۱۴۰۵–۱۴۰۶',
    intro_text: 'این پروژه، فرصتی برای شنیدن صداها و اندیشه‌های دانش‌آموزان است؛ تجربه‌ای برای آموختن روایت‌گری، کار گروهی و تولید محتوای فرهنگی. سه پادکست این مجموعه با نگاه و خلاقیت دانش‌آموزان شکل گرفته‌اند تا تجربه‌ها، پرسش‌ها و ایده‌هایشان را با جامعه مدرسه به اشتراک بگذارند.',
    logo_path: null,
  },
}
