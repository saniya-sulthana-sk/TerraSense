'use client';

import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Camera, Upload } from 'lucide-react';

export default function ImageUpload({ file, fileName, onFile, onClear }) {
  const cameraInput = useRef(null);
  const uploadInput = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectFile = (event) => onFile(event.target.files?.[0]);

  return (
    <div
      className={`upload-box ${dragging ? 'dragging' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => { event.preventDefault(); setDragging(false); onFile(event.dataTransfer.files?.[0]); }}
    >
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="sr-only" onChange={selectFile} />
      <input ref={uploadInput} type="file" accept="image/*" className="sr-only" onChange={selectFile} />
      {file ? (
        <>
          {previewUrl && <img className="soil-preview" src={previewUrl} alt="Selected soil sample" />}
          <div className="upload-icon"><BadgeCheck size={25} /></div>
          <strong>{fileName}</strong>
          <span>{(file.size / 1024 / 1024).toFixed(2)} MB · Image selected</span>
          <button type="button" className="btn btn-quiet" onClick={onClear}>Change image</button>
        </>
      ) : (
        <>
          <div className="upload-icon"><Camera size={25} /></div>
          <strong>Add a clear soil photo</strong>
          <span>JPG, PNG or WEBP</span>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => cameraInput.current?.click()}><Camera size={15} /> Take photo</button>
            <button type="button" className="btn btn-quiet" onClick={() => uploadInput.current?.click()}><Upload size={15} /> Upload image</button>
          </div>
        </>
      )}
    </div>
  );
}
