import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { cn, formatBytes } from '@/src/lib/utils';

interface ImageUploadProps {
  onImageSelect: (file: File, base64: string) => void;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, className }) => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number } | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsCompressing(true);
    try {
      // Compression options
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1024,
        useWebWorker: true,
      };

      const compressedFile = await imageCompression(file, options);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        setFileInfo({ name: file.name, size: compressedFile.size });
        onImageSelect(compressedFile, base64);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Compression error:', error);
    } finally {
      setIsCompressing(false);
    }
  }, [onImageSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': [],
    },
    multiple: false,
  });

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    setFileInfo(null);
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-8 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center min-h-[300px]",
          isDragActive ? "border-emerald-500 bg-emerald-50/50" : "border-zinc-200 hover:border-zinc-300 bg-zinc-50/50",
          preview && "border-solid border-zinc-200 bg-white"
        )}
      >
        <input {...getInputProps()} />

        {isCompressing ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            <p className="text-sm font-medium text-zinc-600">Compressing image...</p>
          </div>
        ) : preview ? (
          <div className="relative w-full h-full flex flex-col items-center">
            <img
              src={preview}
              alt="Preview"
              className="max-h-[400px] rounded-lg shadow-sm object-contain mb-4"
            />
            <div className="flex items-center gap-4 w-full justify-between px-4 py-3 bg-zinc-50 rounded-xl border border-zinc-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-zinc-200">
                  <ImageIcon className="w-5 h-5 text-zinc-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-zinc-900 truncate max-w-[200px]">
                    {fileInfo?.name}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {fileInfo ? formatBytes(fileInfo.size) : ''}
                  </span>
                </div>
              </div>
              <button
                onClick={clearImage}
                className="p-2 hover:bg-zinc-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-zinc-500" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-zinc-100 flex items-center justify-center mb-4">
              <Upload className="w-8 h-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">
              {isDragActive ? "Drop your photo here" : "Upload a photo to restore"}
            </h3>
            <p className="text-sm text-zinc-500 max-w-[260px]">
              Drag and drop your JPG, PNG or WebP file here, or click to browse
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
