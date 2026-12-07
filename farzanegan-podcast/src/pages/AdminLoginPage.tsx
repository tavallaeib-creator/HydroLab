import { useState, type FormEvent } from 'react'
import { ArrowUpLeft, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { BrandMark } from '../components/BrandMark'
import { useSiteData } from '../contexts/SiteDataContext'

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const { data } = useSiteData()

  if (!isSupabaseConfigured || !supabase) return (
    <main className="admin-login-shell">
      <section className="admin-login-card admin-login-card--setup">
        <BrandMark />
        <span className="eyebrow">ADMINISTRATION SETUP</span>
        <h1>پنل مدیریت آماده اتصال است.</h1>
        <p>برای فعال‌شدن ورود مدیر، ابتدا پروژه Supabase را مطابق راهنمای README ایجاد کنید، فایل <code>.env</code> را تکمیل و اسکریپت دیتابیس را اجرا کنید.</p>
        <Link className="button button--primary" to="/">بازگشت به وب‌سایت <ArrowUpLeft size={16} /></Link>
        <div className="setup-check"><ShieldCheck size={18} /> هیچ رمز عبور پیش‌فرض یا حساب مدیریتی ساختگی در پروژه قرار داده نشده است.</div>
      </section>
    </main>
  )

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { error: signInError } = await supabase!.auth.signInWithPassword({ email, password })
      if (signInError) throw signInError
      const { data: isAdmin, error: roleError } = await supabase!.rpc('is_admin')
      if (roleError || isAdmin !== true) {
        await supabase!.auth.signOut()
        throw new Error('این حساب اجازه دسترسی به پنل مدیریت را ندارد.')
      }
      navigate('/admin', { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ورود انجام نشد. اطلاعات را بررسی کنید.')
    } finally { setBusy(false) }
  }

  return (
    <main className="admin-login-shell">
      <section className="admin-login-card">
        <Link to="/" className="admin-login-back"><ArrowUpLeft size={15} /> بازگشت به وب‌سایت</Link>
        <BrandMark />
        <span className="eyebrow">SECURE ADMIN AREA</span>
        <h1>ورود به پنل مدیریت</h1>
        <p>برای مدیریت محتوای رسانه‌ای مدرسه، وارد حساب مدیر شوید.</p>
        <form className="admin-form" onSubmit={submit}>
          <label>نام کاربری (ایمیل مدیر)<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" dir="ltr" /></label>
          <label>رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="رمز عبور حساب مدیر" dir="ltr" /></label>
          {error && <div className="form-error">{error}</div>}
          <button type="submit" className="button button--primary button--full" disabled={busy}>{busy ? 'در حال بررسی…' : 'ورود امن'} <LockKeyhole size={16} /></button>
        </form>
        <div className="admin-login-foot"><ShieldCheck size={16} /> دسترسی فقط برای حساب‌های مجاز مدرسه</div>
        <span className="admin-login-school">{data.settings.school_name}</span>
      </section>
    </main>
  )
}
