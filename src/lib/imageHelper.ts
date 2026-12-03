/**
 * Utility to process, optimize and convert user uploaded files to Base64 Data URL
 * Automatically downscales large phone photos (e.g. 4000px) and compresses to fit payload limits
 */
export async function processImageUpload(
  file: File,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.85,
  maxDataUrlLength = 450_000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const renderToDataUrl = (w: number, h: number, mime: string, q: number): string | null => {
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(w));
          canvas.height = Math.max(1, Math.round(h));
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL(mime, q);
        };

        // Prefer WebP (supports transparency + small size); fallback to JPEG for opaque/unsupported
        const probeWebp = renderToDataUrl(Math.min(width, 16), Math.min(height, 16), 'image/webp', 0.8);
        const supportsWebp = Boolean(probeWebp && probeWebp.startsWith('data:image/webp'));
        const preferredMime = supportsWebp ? 'image/webp' : 'image/jpeg';

        let curW = width;
        let curH = height;
        let curQ = quality;
        let dataUrl = renderToDataUrl(curW, curH, preferredMime, curQ);

        if (!dataUrl) {
          resolve(readerEvent.target?.result as string);
          return;
        }

        // Iteratively reduce quality / dimensions if the encoded Data URL is still too large
        for (let attempt = 0; attempt < 6 && dataUrl.length > maxDataUrlLength; attempt += 1) {
          if (curQ > 0.55) {
            curQ = Math.max(0.5, curQ - 0.14);
          } else {
            curW *= 0.72;
            curH *= 0.72;
            curQ = 0.76;
          }
          const next = renderToDataUrl(curW, curH, preferredMime, curQ);
          if (!next) break;
          dataUrl = next;
        }

        if (dataUrl.length > maxDataUrlLength) {
          reject(new Error('ไฟล์รูปภาพมีขนาดใหญ่เกินไป กรุณาเลือกภาพที่ขนาดเล็กลงค่ะ'));
          return;
        }

        resolve(dataUrl);
      };

      img.onerror = () => {
        reject(new Error('ไม่สามารถประมวลผลไฟล์ภาพได้ค่ะ'));
      };

      img.src = readerEvent.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('เกิดข้อผิดพลาดในการอ่านไฟล์ค่ะ'));
    };

    reader.readAsDataURL(file);
  });
}
