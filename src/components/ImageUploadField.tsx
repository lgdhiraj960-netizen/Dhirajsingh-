import { useState, type ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  prefix?: string;
  authHeaders: () => Record<string, string>;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  prefix = 'img',
  authHeaders,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 3.8 * 1024 * 1024) {
      setUploadError('File size must be under 3.8 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ dataUrl, prefix }),
      });

      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        setUploadError(payload.error || 'Image upload failed.');
        return;
      }
      onChange(payload.url);
    } catch {
      setUploadError('Upload failed due to a network error.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-300">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or upload file..."
          className="min-h-[40px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />

        <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear image"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 hover:text-red-400"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {value && (
        <div className="mt-2 h-20 w-28 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
    </div>
  );
}
