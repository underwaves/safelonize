import React, { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useToast } from '../components/common/useToast';
import { useShopData } from '../lib/useShopData';
import { usePageMeta } from '../lib/usePageMeta';

export const AdminLoginPage: React.FC = () => {
  const { isAdmin, isLoading, loginAdmin } = useShopData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const passwordInputId = useId();
  const errorId = useId();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  usePageMeta(
    'เข้าสู่ระบบหลังบ้าน — safelonize',
    'หน้าเข้าสู่ระบบจัดการร้านค้าและคิวงานสำหรับเจ้าของร้าน safelonize'
  );

  useEffect(() => {
    if (!isLoading && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdmin, isLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = password;
    if (!trimmed) {
      setErrorMsg('กรุณากรอกรหัสผ่านก่อนเข้าสู่ระบบค่ะ');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const result = await loginAdmin(trimmed);
      if (result.ok) {
        showToast('ยินดีต้อนรับเข้าสู่ระบบหลังบ้านของคุณเซฟค่ะ ♡', 'heart');
        navigate('/admin/dashboard');
      } else {
        const message = result.error || 'รหัสผ่านไม่ถูกต้องค่ะ';
        setErrorMsg(message);
        showToast(message, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Card
        showWashi={true}
        washiColor="lavender"
        cornerSticker="heart"
        className="max-w-md w-full border-2 border-pastel-pink-300 bg-white/95 text-center shadow-fluffy"
      >
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-pastel-pink-200 to-pastel-lavender-200 flex items-center justify-center text-3xl mb-3 shadow-sm border-2 border-white">
            <span aria-hidden="true">🔐</span>
          </div>
          <h1 className="font-heading font-extrabold text-2xl text-pastel-text-main">
            Admin Backoffice Login
          </h1>
          <p className="font-body text-xs md:text-sm text-pastel-text-muted mt-1 leading-relaxed">
            ระบบจัดการหลังบ้านร้าน safelonize (เฉพาะผู้ดูแลร้านเท่านั้น)
          </p>
        </div>

        {errorMsg && (
          <div
            id={errorId}
            role="alert"
            className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-cute font-bold text-left"
          >
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label
              htmlFor={passwordInputId}
              className="block text-xs font-cute font-bold text-pastel-text-main mb-1"
            >
              รหัสผ่านเจ้าของร้าน (Admin Password)
            </label>
            <div className="relative">
              <input
                id={passwordInputId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? errorId : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านผู้ดูแลระบบ..."
                className="w-full min-h-[44px] pl-4 pr-12 py-2.5 rounded-2xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-sm font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] rounded-xl text-pastel-text-muted hover:text-pastel-pink-600 flex items-center justify-center text-sm"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="pink-accent"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            เข้าสู่ระบบจัดการร้าน ♡
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-pastel-pink-100 text-xs font-body text-pastel-text-muted leading-relaxed">
          <p>
            การเข้าสู่ระบบใช้ Session Cookie ที่ตรวจสอบลายเซ็นบนเซิร์ฟเวอร์ (Cloudflare Worker Secrets)
          </p>
        </div>
      </Card>
    </div>
  );
};
