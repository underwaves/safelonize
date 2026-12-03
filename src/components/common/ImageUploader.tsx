import React, { useId, useRef, useState } from 'react';
import { processImageUpload } from '../../lib/imageHelper';
import { useToast } from './useToast';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  maxWidth?: number;
  maxDataUrlLength?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'รูปภาพผลงาน (อัปโหลดจากเครื่อง หรือวาง URL)',
  hint = 'รองรับไฟล์ PNG, JPG, WebP (บีบอัดอัตโนมัติเพื่อความเร็ว)',
  maxWidth = 1000,
  maxDataUrlLength = 450_000,
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const urlInputId = useId();
  const fileInputId = useId();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const processSelectedFile = async (file: File) => {
    setUploadError(null);
    setIsProcessing(true);
    try {
      const dataUrl = await processImageUpload(file, maxWidth, maxWidth, 0.85, maxDataUrlLength);
      onChange(dataUrl);
      showToast('โหลดรูปภาพเรียบร้อยแล้ว! อย่าลืมกดปุ่มบันทึกด้านล่างนะคะ ♡', 'heart');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดรูปภาพ กรุณาลองใหม่อีกครั้งค่ะ';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    await processSelectedFile(file);
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={mode === 'upload' ? fileInputId : urlInputId}
          className="text-xs font-cute font-bold text-pastel-text-main"
        >
          {label}
        </label>

        {/* Toggle Upload vs URL */}
        <div className="flex bg-pastel-pink-100 rounded-full p-0.5 text-xs font-cute font-bold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`min-h-[36px] px-3 py-1 rounded-full transition-colors ${
              mode === 'upload'
                ? 'bg-pastel-pink-600 text-white shadow-xs'
                : 'text-pastel-text-main hover:bg-white/60'
            }`}
          >
            📁 อัปโหลดจากเครื่อง
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`min-h-[36px] px-3 py-1 rounded-full transition-colors ${
              mode === 'url'
                ? 'bg-pastel-pink-600 text-white shadow-xs'
                : 'text-pastel-text-main hover:bg-white/60'
            }`}
          >
            🔗 ใช้ลิงก์ URL
          </button>
        </div>
      </div>

      {uploadError && (
        <div
          role="alert"
          className="text-xs font-cute font-bold text-rose-800 bg-rose-50 border border-rose-300 rounded-xl px-3 py-2"
        >
          {uploadError}
        </div>
      )}

      {mode === 'upload' ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
            isDragging
              ? 'border-pastel-pink-600 bg-pastel-pink-100 scale-[1.01]'
              : 'border-pastel-pink-300 bg-pastel-pink-50/40'
          }`}
        >
          <input
            id={fileInputId}
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp, image/gif"
            onChange={handleFileChange}
            className="sr-only"
          />

          {isProcessing ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2">
              <span className="animate-spin text-2xl" aria-hidden="true">
                🌸
              </span>
              <span className="text-xs font-cute font-bold text-pastel-pink-600">
                กำลังประมวลผลและย่อขนาดรูปภาพให้คมชัด...
              </span>
            </div>
          ) : value ? (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-pastel-pink-200 shrink-0 shadow-xs">
                <img src={value} alt="ภาพตัวอย่างที่อัปโหลด" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-center sm:text-left space-y-2">
                <div>
                  <span className="text-xs font-cute font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    ✅ โหลดรูปภาพเรียบร้อยแล้ว
                  </span>
                  <p className="text-xs font-body text-pastel-text-muted">
                    กดปุ่มด้านล่างเพื่อเลือกรูปใหม่ หรือลากไฟล์มาวางทับในกรอบนี้ค่ะ
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-cute font-bold bg-pastel-pink-600 text-white hover:bg-pastel-pink-700 shadow-xs transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">🖼️</span>
                    <span>เปลี่ยนรูปภาพ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('url')}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-cute font-bold bg-white text-pastel-text-main border border-pastel-pink-300 hover:bg-pastel-pink-100 shadow-2xs transition-colors cursor-pointer"
                  >
                    <span aria-hidden="true">🔗</span>
                    <span>วางลิงก์ URL</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-3 space-y-2.5">
              <span className="text-3xl block" aria-hidden="true">
                🖼️
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-cute font-bold bg-pastel-pink-600 text-white hover:bg-pastel-pink-700 shadow-xs transition-colors cursor-pointer"
                >
                  <span aria-hidden="true">📁</span>
                  <span>เลือกรูปจากเครื่อง / มือถือ</span>
                </button>
              </div>
              <div className="text-xs font-body text-pastel-text-muted">
                หรือลากไฟล์รูปภาพมาวางในกรอบนี้ • {hint}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <input
            id={urlInputId}
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/artwork.png หรือวาง URL รูปภาพ..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-pastel-pink-50/40 border border-pastel-pink-300 text-sm font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
          />
          {value && (
            <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-pastel-pink-200 shadow-xs mx-auto sm:mx-0">
              <img
                src={value}
                alt="ภาพตัวอย่างจาก URL"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%23FFEBF2"/><text x="50" y="55" font-size="10" text-anchor="middle" fill="%23C82B67">Image Error</text></svg>';
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
