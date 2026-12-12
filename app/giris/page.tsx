'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) { setError('E-posta veya şifre hatalı. Bilgilerinizi kontrol edin.'); return; }
    const next = new URLSearchParams(window.location.search).get('next'); router.push(next || '/panel'); router.refresh();
  }
  return <main className="auth-shell"><Link className="brand auth-brand" href="/">MutluAn<span>✳</span></Link><section className="auth-card"><span className="eyebrow">YENİDEN HOŞ GELDİNİZ</span><h1>Hesabınıza giriş yapın.</h1><p>Davetiyelerinize ve güzel anılarınıza kaldığınız yerden devam edin.</p><form onSubmit={submit} className="auth-form"><label>E-posta adresi<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="ornek@mail.com"/></label><label>Şifre<input type="password" autoComplete="current-password" required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Şifreniz"/></label>{error && <div className="form-error">{error}</div>}<button className="button dark auth-submit" disabled={busy}>{busy?'Giriş yapılıyor…':'Giriş yap'}</button></form><div className="auth-foot">Henüz hesabınız yok mu? <Link href="/kayit">Ücretsiz hesap oluşturun</Link></div></section><small className="auth-note">Her davetin bir MutluAn'ı var.</small></main>;
}
