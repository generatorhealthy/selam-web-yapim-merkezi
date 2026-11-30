import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Video, CalendarCheck, MessageSquare, Check, Pencil, KeyRound, RefreshCw, LoaderCircle } from "lucide-react";
import { iconUrl } from "@/components/home/media";
import "./login-page.css";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { HorizontalNavigation } from "@/components/HorizontalNavigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Shield, Phone, ArrowLeft, CheckCircle2, Fingerprint } from "lucide-react";
import { useRateLimit } from "@/hooks/useRateLimit";
import { resolveLoginDestination } from "@/lib/loginDestination";

type LoginStep = 'identifier' | 'password' | 'otp' | 'forgot' | 'forgot-otp' | 'forgot-reset';

const LoginPage = () => {
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<LoginStep>('identifier');
  const [forgotPasswordIdentifier, setForgotPasswordIdentifier] = useState("");
  
  const [isResetLoading, setIsResetLoading] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const { toast: notify } = useToast();
  const [formError, setFormError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const toast: typeof notify = (options) => {
    if (options.variant === "destructive") setFormError(String(options.description || options.title || "İşlem tamamlanamadı."));
    return notify(options);
  };
  const navigate = useNavigate();
  
  const rateLimit = useRateLimit({
    maxAttempts: 5,
    windowMs: 15 * 60 * 1000
  });

  const isPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    return /^(\+?[0-9]{10,13})$/.test(cleaned) || /^0[0-9]{10}$/.test(cleaned);
  };

  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown(otpCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  const resolvePostLoginRoute = async (userId: string, email: string): Promise<string> => {
    const { data: specialists } = await supabase
      .from('specialists')
      .select('id')
      .or(`user_id.eq.${userId},email.eq.${email}`)
      .limit(1);
    if (specialists && specialists.length > 0) return '/doktor-paneli';

    const { data: patient } = await supabase
      .from('patient_profiles')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();
    if (patient) return '/danisan-paneli';

    // Auto-create patient profile for new users
    await supabase.from('patient_profiles').insert({
      user_id: userId,
      email,
      auth_provider: 'email',
    });
    return '/danisan-paneli';
  };

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const route = await resolvePostLoginRoute(session.user.id, session.user.email || '');
        navigate(resolveLoginDestination(route, window.location.search));
      }
    };
    checkAuth();
  }, [navigate]);

  const handleIdentifierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) return;

    if (isPhoneNumber(loginIdentifier)) {
      setOtpSending(true);
      try {
        const { data, error } = await supabase.functions.invoke('specialist-otp', {
          body: { action: 'send', phone: loginIdentifier.trim() }
        });

        if (error || (data && !data.success)) {
          toast({ title: "Hata", description: data?.error || "OTP gönderilemedi.", variant: "destructive" });
          return;
        }

        toast({ title: "Kod Gönderildi", description: "Telefonunuza 6 haneli doğrulama kodu gönderildi." });
        setStep('otp');
        setOtpCountdown(120);
      } catch (error) {
        console.error('OTP error:', error);
        toast({ title: "Hata", description: "Doğrulama kodu gönderilemedi.", variant: "destructive" });
      } finally {
        setOtpSending(false);
      }
    } else {
      // Skip pre-check: Supabase Auth itself will validate credentials.
      // This ensures specialists with valid auth accounts can always log in,
      // even if their profile rows are missing from public tables.
      setStep('password');
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rateLimit.isRateLimited()) {
      toast({ title: "Çok Fazla Deneme", description: "Çok fazla başarısız giriş denemesi. 15 dakika sonra tekrar deneyin.", variant: "destructive" });
      return;
    }

    if (!rateLimit.recordAttempt()) {
      toast({ title: "Giriş Denemesi Sınırı", description: "15 dakika içinde maksimum 5 deneme yapabilirsiniz.", variant: "destructive" });
      return;
    }

    setIsLoading(true);

    try {
      const email = loginIdentifier.trim();
      
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        toast({ title: "Giriş Hatası", description: "E-posta veya şifre hatalı.", variant: "destructive" });
        return;
      }

      if (!authData.user) {
        toast({ title: "Giriş Hatası", description: "Kullanıcı bilgileri alınamadı.", variant: "destructive" });
        return;
      }

      const route = await resolvePostLoginRoute(authData.user.id, email);
      rateLimit.reset();
      toast({ title: "Giriş Başarılı", description: "Yönlendiriliyorsunuz..." });
      navigate(resolveLoginDestination(route, window.location.search));

    } catch (error) {
      console.error('Giriş hatası:', error);
      toast({ title: "Hata", description: "Beklenmeyen bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast({ title: "Hata", description: "6 haneli kodu girin.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('specialist-otp', {
        body: { action: 'verify', phone: loginIdentifier.trim(), code: otpCode }
      });

      if (error || !data?.success) {
        toast({ title: "Doğrulama Hatası", description: data?.error || "Geçersiz veya süresi dolmuş kod.", variant: "destructive" });
        return;
      }

      if (data.action_link) {
        const url = new URL(data.action_link);
        const token_hash = url.searchParams.get('token') || data.token_hash;
        
        const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: token_hash || data.token_hash,
          type: 'magiclink',
        });

        if (verifyError) {
          console.error('Verify error:', verifyError);
          toast({ title: "Giriş Hatası", description: "Oturum açılamadı. Lütfen tekrar deneyin.", variant: "destructive" });
          return;
        }

        if (verifyData?.session) {
          toast({ title: "Giriş Başarılı", description: "Doktor paneline yönlendiriliyorsunuz..." });
          navigate(resolveLoginDestination('/doktor-paneli', window.location.search));
          return;
        }
      }

      toast({ title: "Hata", description: "Oturum açılamadı.", variant: "destructive" });
    } catch (error) {
      console.error('OTP verify error:', error);
      toast({ title: "Hata", description: "Beklenmeyen bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (otpCountdown > 0) return;
    setOtpSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('specialist-otp', {
        body: { action: 'send', phone: loginIdentifier.trim() }
      });
      if (!error && data?.success) {
        toast({ title: "Kod Gönderildi", description: "Yeni doğrulama kodu gönderildi." });
        setOtpCountdown(120);
      } else {
        toast({ title: "Hata", description: data?.error || "Kod gönderilemedi.", variant: "destructive" });
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const identifier = forgotPasswordIdentifier.trim();
    if (!identifier) return;
    
    setIsResetLoading(true);

    try {
      if (isPhoneNumber(identifier)) {
        // Phone-based reset: send OTP
        const { data, error } = await supabase.functions.invoke('specialist-otp', {
          body: { action: 'send', phone: identifier }
        });

        if (error || (data && !data.success)) {
          toast({ title: "Hata", description: data?.error || "Bu telefon numarası ile kayıtlı uzman bulunamadı.", variant: "destructive" });
          return;
        }

        setStep('forgot-otp');
        setOtpCountdown(120);
        setOtpCode('');
        toast({ title: "Kod Gönderildi", description: "Telefonunuza 6 haneli doğrulama kodu gönderildi." });
      } else {
        // Email-based reset
        const { data: specialist } = await supabase
          .from('specialists')
          .select('email')
          .eq('email', identifier)
          .maybeSingle();

        if (!specialist) {
          toast({ title: "E-posta Bulunamadı", description: "Bu e-posta ile kayıtlı uzman bulunamadı.", variant: "destructive" });
          return;
        }

        const { error } = await supabase.auth.resetPasswordForEmail(identifier, {
          redirectTo: `${window.location.origin}/sifre-sifirla`
        });

        if (error) {
          toast({ title: "Hata", description: "Şifre sıfırlama e-postası gönderilemedi.", variant: "destructive" });
          return;
        }

        toast({ title: "E-posta Gönderildi", description: "Şifre sıfırlama linki e-posta adresinize gönderildi." });
        setResetSent(true);
      }
    } catch {
      toast({ title: "Hata", description: "Beklenmeyen bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleForgotOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast({ title: "Hata", description: "6 haneli kodu girin.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('specialist-otp', {
        body: { action: 'verify', phone: forgotPasswordIdentifier.trim(), code: otpCode }
      });

      if (error || !data?.success) {
        toast({ title: "Doğrulama Hatası", description: data?.error || "Geçersiz veya süresi dolmuş kod.", variant: "destructive" });
        return;
      }

      if (data.action_link) {
        const url = new URL(data.action_link);
        const token_hash = url.searchParams.get('token') || data.token_hash;
        
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: token_hash || data.token_hash,
          type: 'magiclink',
        });

        if (verifyError) {
          toast({ title: "Hata", description: "Oturum açılamadı. Lütfen tekrar deneyin.", variant: "destructive" });
          return;
        }

        // Session created, now show new password form
        setStep('forgot-reset');
        toast({ title: "Doğrulandı", description: "Şimdi yeni şifrenizi belirleyin." });
        return;
      }

      toast({ title: "Hata", description: "Doğrulama başarısız oldu.", variant: "destructive" });
    } catch {
      toast({ title: "Hata", description: "Beklenmeyen bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotResendOtp = async () => {
    if (otpCountdown > 0) return;
    setOtpSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('specialist-otp', {
        body: { action: 'send', phone: forgotPasswordIdentifier.trim() }
      });
      if (!error && data?.success) {
        toast({ title: "Kod Gönderildi", description: "Yeni doğrulama kodu gönderildi." });
        setOtpCountdown(120);
      } else {
        toast({ title: "Hata", description: data?.error || "Kod gönderilemedi.", variant: "destructive" });
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      toast({ title: "Şifre Çok Kısa", description: "Şifre en az 6 karakter olmalıdır.", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast({ title: "Şifreler Eşleşmiyor", description: "Girdiğiniz şifreler birbiriyle eşleşmiyor.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast({ title: "Hata", description: "Şifre güncellenirken bir hata oluştu.", variant: "destructive" });
        return;
      }

      toast({ title: "Şifre Güncellendi", description: "Şifreniz başarıyla güncellendi. Giriş yapabilirsiniz." });
      await supabase.auth.signOut();
      setStep('identifier');
      setNewPassword('');
      setConfirmNewPassword('');
      setForgotPasswordIdentifier('');
    } catch {
      toast({ title: "Hata", description: "Beklenmeyen bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const inputIsPhone = /^\+?\d/.test(loginIdentifier.trim());
  const secondStep = ['password', 'otp', 'forgot-otp', 'forgot-reset'].includes(step);
  const back = () => {
    setFormError(''); setResetSent(false);
    if (step === 'forgot-otp') { setStep('forgot'); setOtpCode(''); }
    else { setStep('identifier'); setPassword(''); setOtpCode(''); }
  };
  const account = (identifier: string, phone: boolean) => <div className="login-account">
    <span className={`login-method-icon ${phone ? 'is-phone' : ''}`}>{phone ? <Phone size={18}/> : <Mail size={18}/>}</span>
    <div className="min-w-0 flex-1"><strong title={identifier}>{phone ? identifier.replace(/(\d{4})\d+(\d{2})$/, '$1 *** ** $2') : identifier}</strong><small>{phone ? 'Telefon ile giriş' : 'E-posta ile giriş'}</small></div>
    <Button variant="outline" size="sm" onClick={back} className="login-change"><Pencil size={13}/>Değiştir</Button>
  </div>;
  const otpFields = (forgot = false) => <>
    {account(forgot ? forgotPasswordIdentifier : loginIdentifier, true)}
    <Label htmlFor={forgot ? 'forgotOtp' : 'otp'} className="sr-only">Doğrulama kodu</Label>
    <InputOTP id={forgot ? 'forgotOtp' : 'otp'} maxLength={6} inputMode="numeric" autoComplete="one-time-code" autoFocus value={otpCode} onChange={value=>{setOtpCode(value.replace(/\D/g,''));setFormError('');}} containerClassName="login-otp-container" aria-invalid={!!formError}>
      <InputOTPGroup className="login-otp-group">{Array.from({length:6},(_,index)=><InputOTPSlot key={index} index={index} className={`login-otp-slot ${otpCode[index] ? 'is-filled' : ''}`}/>)}</InputOTPGroup>
    </InputOTP>
    <div className="login-resend"><Button variant="ghost" disabled={otpCountdown>0 || otpSending} onClick={forgot ? handleForgotResendOtp : handleResendOtp}><RefreshCw size={14}/>Yeniden gönder {otpCountdown>0 && <strong>{Math.floor(otpCountdown/60)}:{String(otpCountdown%60).padStart(2,'0')}</strong>}</Button><Button variant="link" onClick={()=>toast({title:'Kod gelmedi mi?',description:'Telefon numaranızı kontrol edin. Süre dolunca yeniden kod isteyebilirsiniz.'})}>Kod gelmedi mi?</Button></div>
  </>;
  const submitButton = (label: string, busy: boolean, disabled = false) => <Button type="submit" className="login-submit" disabled={busy || disabled}>{busy ? <><LoaderCircle size={18} className="animate-spin"/>İşlem yapılıyor…</> : <>{label}<ArrowRight size={18}/></>}</Button>;

  return <div className="login-page">
    <HorizontalNavigation/>
    <main className="login-layout">
      <aside className="login-visual">
        <div className="login-visual-content">
          <div className="login-panel-label"><img src={iconUrl} alt="" width="26" height="26"/>Uzman Paneli</div>
          <h2>Tekrar hoş geldiniz</h2>
          <p>Randevularınız, danışanlarınız ve profiliniz tek panelde.</p>
          <div className="login-preview">
            <div className="login-preview-heading"><strong>Bugün</strong><span>Panel önizlemesi</span></div>
            {[{icon:Video,title:'Online görüşme',time:'10:00',tone:'blue'},{icon:CalendarCheck,title:'Yüz yüze seans',time:'13:30',tone:'mint'},{icon:MessageSquare,title:'Yeni mesaj',time:'16:00',tone:'peach'}].map(({icon:Icon,title,time,tone})=><div className="login-preview-row" key={title}><span className={`login-preview-icon login-preview-${tone}`}><Icon size={18}/></span><div><strong>{title}</strong><small>{time}</small></div><Check size={17} className="login-preview-check"/></div>)}
          </div>
          <ul className="login-benefits">{['Randevu ve danışan yönetimi','Online ve yüz yüze görüşme','Blog ve test paylaşımı'].map(text=><li key={text}><CheckCircle2 size={19}/>{text}</li>)}</ul>
        </div>
        <svg className="login-wave" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 Q140 -30 300 105 T600 95 V240 H0Z"/><path d="M0 190 Q170 20 330 150 T600 160 V240 H0Z"/></svg>
      </aside>
      <section className="login-form-side">
        <div className="login-form-card">
          {step!=='identifier' && <Button variant="ghost" className="login-back" onClick={back}><ArrowLeft size={14}/>{step==='forgot' ? 'Girişe dön' : 'Geri dön'}</Button>}
          {!step.startsWith('forgot') && <div className="login-progress" aria-label={`Adım ${secondStep ? 2 : 1} / 2`}><i/><i className={secondStep ? 'is-active' : ''}/><span>Adım {secondStep ? 2 : 1} / 2</span></div>}
          {step==='forgot' && <span className="login-forgot-icon"><KeyRound size={24}/></span>}
          <header className="login-form-heading"><h1>{step==='forgot' ? 'Şifrenizi mi unuttunuz?' : step==='forgot-reset' ? 'Yeni şifre belirle' : step==='otp' || step==='forgot-otp' ? 'Doğrulama kodu' : step==='password' ? 'Şifrenizi girin' : 'Giriş yap'}</h1><p>{step==='forgot' ? 'E-posta adresinizi veya telefonunuzu girin, şifrenizi sıfırlayalım.' : step==='forgot-reset' ? 'Hesabınız için yeni şifrenizi belirleyin.' : step==='otp' || step==='forgot-otp' ? 'Telefonunuza gönderilen 6 haneli kodu girin.' : step==='password' ? 'Hesabınıza erişmek için şifrenizi yazın.' : 'E-posta adresiniz veya telefon numaranızla devam edin.'}</p></header>
          {formError && <p className="login-error" role="alert">{formError}</p>}
          {step==='identifier' && <form onSubmit={handleIdentifierSubmit}>
            <Label htmlFor="identifier">E-posta veya telefon</Label><div className="login-input-wrap">{inputIsPhone ? <Phone size={19}/> : <Mail size={19}/>}<Input id="identifier" value={loginIdentifier} onChange={e=>{setLoginIdentifier(e.target.value);setFormError('');}} autoComplete="username" required placeholder="ornek@email.com veya 05XX XXX XX XX" aria-invalid={!!formError}/></div>
            {submitButton('Devam et',otpSending)}
            <div className="login-methods"><div><span className="login-method-icon"><Lock size={17}/></span><p><strong>E-posta ile</strong><small>Şifrenizle giriş</small></p></div><div><span className="login-method-icon is-phone"><Phone size={17}/></span><p><strong>Telefon ile</strong><small>SMS kodu ile giriş</small></p></div></div>
            <div className="login-divider">Hesabınız yok mu?</div><Button variant="secondary" className="login-register" onClick={()=>navigate('/kayit-ol')}>Uzman olarak kayıt ol</Button>
          </form>}
          {step==='password' && <form onSubmit={handlePasswordLogin}>
            {account(loginIdentifier,false)}<Label htmlFor="password">Şifre</Label><div className="login-input-wrap"><Lock size={19}/><Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e=>{setPassword(e.target.value);setFormError('');}} autoComplete="current-password" required autoFocus placeholder="••••••••" aria-invalid={!!formError}/><Button type="button" variant="ghost" size="icon" className="login-eye" aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'} onClick={()=>setShowPassword(v=>!v)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</Button></div>
            <div className="login-password-tools"><Button variant="link" onClick={()=>{setStep('forgot');setForgotPasswordIdentifier(loginIdentifier);setFormError('');}}>Şifremi unuttum</Button></div>
            {submitButton('Giriş yap',isLoading)}
          </form>}
          {(step==='otp' || step==='forgot-otp') && <form onSubmit={step==='otp' ? handleOtpVerify : handleForgotOtpVerify}>{otpFields(step==='forgot-otp')}{submitButton(step==='otp' ? 'Doğrula ve giriş yap' : 'Doğrula',isLoading,otpCode.length!==6)}</form>}
          {step==='forgot' && <form onSubmit={handleForgotPassword}>
            <Label htmlFor="forgotIdentifier">E-posta veya telefon</Label><div className="login-input-wrap">{isPhoneNumber(forgotPasswordIdentifier) ? <Phone size={19}/> : <Mail size={19}/>}<Input id="forgotIdentifier" value={forgotPasswordIdentifier} onChange={e=>{setForgotPasswordIdentifier(e.target.value);setFormError('');setResetSent(false);}} autoComplete="username" required disabled={isResetLoading} placeholder="ornek@email.com veya 05XX XXX XX XX" aria-invalid={!!formError}/></div>
            {submitButton(isPhoneNumber(forgotPasswordIdentifier) ? 'Doğrulama kodu gönder' : 'Bağlantı gönder',isResetLoading)}
            {resetSent && <div className="login-reset-success" role="status"><CheckCircle2 size={20}/><div><strong>Bağlantı gönderildi</strong><p>Gelen kutunuzu ve spam klasörünü kontrol edin.</p></div></div>}
          </form>}
          {step==='forgot-reset' && <form onSubmit={handleSetNewPassword}>
            <Label htmlFor="newPassword">Yeni şifre</Label><div className="login-input-wrap"><Lock size={19}/><Input id="newPassword" type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password" required autoFocus placeholder="En az 6 karakter"/><Button type="button" variant="ghost" size="icon" className="login-eye" aria-label="Yeni şifreyi göster veya gizle" onClick={()=>setShowNewPassword(v=>!v)}>{showNewPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</Button></div>
            <Label htmlFor="confirmNewPassword">Şifre tekrar</Label><div className="login-input-wrap"><Lock size={19}/><Input id="confirmNewPassword" type={showNewPassword ? 'text' : 'password'} value={confirmNewPassword} onChange={e=>setConfirmNewPassword(e.target.value)} autoComplete="new-password" required placeholder="Şifrenizi tekrar girin"/></div>{submitButton('Şifreyi güncelle',isLoading)}
          </form>}
          <div className="login-security"><Shield size={15}/>Güvenli bağlantı ile giriş</div>
        </div>
      </section>
    </main>
  </div>;
};

export default LoginPage;
