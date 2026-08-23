import { useState, useRef, DragEvent, ChangeEvent } from 'react';

interface FileUploadProps {
  label?: string;
  helpText?: string;
  error?: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  onChange?: (files: File[]) => void;
  className?: string;
  id?: string;
}

export default function FileUpload({
  label,
  helpText,
  error,
  accept,
  multiple = false,
  required,
  onChange,
  className = '',
  id,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : 'file-upload');

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles || newFiles.length === 0) return;
    const fileArr = Array.from(newFiles);
    setFiles(multiple ? [...files, ...fileArr] : [fileArr[0]]);
    onChange?.(fileArr);
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const removeFile = (idx: number) => {
    const updated = files.filter((_, i) => i !== idx);
    setFiles(updated);
    onChange?.(updated);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={uploadId} className="text-sm font-medium text-foreground-800 flex items-center gap-1">
          {label}
          {required && <span className="text-accent-500" aria-hidden="true">*</span>}
        </label>
      )}
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'border-primary-400 bg-primary-50/50'
            : error
              ? 'border-accent-300 bg-accent-50/30'
              : 'border-background-300 hover:border-background-400 bg-background-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={uploadId}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="sr-only"
          aria-label={label || 'File upload'}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center gap-2 w-full cursor-pointer"
        >
          <div className="w-10 h-10 flex items-center justify-center rounded-full bg-background-100">
            <i className="ri-upload-cloud-2-line text-xl text-foreground-500"></i>
          </div>
          <div>
            <span className="text-sm font-medium text-primary-600 hover:text-primary-700">
              Click to upload
            </span>
            <span className="text-sm text-foreground-500"> or drag and drop</span>
          </div>
          {accept && (
            <p className="text-xs text-foreground-400">
              {accept.replace(/,/g, ', ')}
            </p>
          )}
        </button>
      </div>

      {files.length > 0 && (
        <ul className="space-y-1.5 mt-1">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-2 text-sm text-foreground-700 bg-background-100 rounded-md px-3 py-2">
              <i className="ri-file-line text-base text-foreground-400" aria-hidden="true"></i>
              <span className="flex-1 truncate">{f.name}</span>
              <span className="text-xs text-foreground-500 whitespace-nowrap">
                {(f.size / 1024).toFixed(0)} KB
              </span>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="text-foreground-400 hover:text-accent-500 transition-colors"
                aria-label={`Remove ${f.name}`}
              >
                <i className="ri-close-line text-base"></i>
              </button>
            </li>
          ))}
        </ul>
      )}

      {helpText && !error && (
        <p className="text-xs text-foreground-500">{helpText}</p>
      )}
      {error && (
        <p className="text-xs text-accent-600 flex items-center gap-1" role="alert">
          <i className="ri-error-warning-line text-sm" aria-hidden="true"></i>
          {error}
        </p>
      )}
    </div>
  );
}