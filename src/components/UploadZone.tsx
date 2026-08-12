import React, { useRef, useState } from 'react';
import { PhotoGpsData } from '../types';
import { parsePhotoExif } from '../utils/exifParser';
import { UploadCloud, Image as ImageIcon, MapPinOff, AlertTriangle, Trash2, CheckCircle2, Loader2, Sparkles } from 'lucide-react';

interface UploadZoneProps {
  photos: PhotoGpsData[];
  onPhotosAdded: (newPhotos: PhotoGpsData[]) => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  photos,
  onPhotosAdded,
  onClearAll,
  onLoadSample,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files).filter((f) => f.type.startsWith('image/') || f.name.match(/\.(jpg|jpeg|png|heic|heif)$/i));
    if (fileList.length === 0) return;

    setIsProcessing(true);
    setProgress({ current: 0, total: fileList.length });

    const results: PhotoGpsData[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const parsed = await parsePhotoExif(fileList[i]);
      results.push(parsed);
      setProgress({ current: i + 1, total: fileList.length });
    }

    onPhotosAdded(results);
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const validGpsPhotos = photos.filter((p) => p.hasGps);
  const noGpsPhotos = photos.filter((p) => !p.hasGps);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-emerald-600" />
            야외 수업 사진 업로드 및 분석
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            여러 장의 사진을 선택하거나 드래그하여 업로드하세요. GPS 위도/경도가 자동 분석됩니다.
          </p>
        </div>

        {photos.length > 0 && (
          <button
            onClick={onClearAll}
            className="self-start sm:self-auto text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-lg font-medium flex items-center space-x-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>사진 전체 초기화</span>
          </button>
        )}
      </div>

      {/* Drag & Drop Upload Container */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/70 scale-[1.01]'
            : 'border-slate-300 hover:border-emerald-400 bg-slate-50/60 hover:bg-emerald-50/30'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          multiple
          accept="image/*,.heic,.heif,.jpg,.jpeg,.png"
          className="hidden"
        />

        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-4 space-y-3">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
            <div className="text-sm font-semibold text-slate-700">
              사진 EXIF GPS 메타데이터 파싱 중... ({progress.current} / {progress.total})
            </div>
            <div className="w-48 bg-slate-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-emerald-500 h-full transition-all duration-150"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <div className="bg-emerald-100/80 p-3.5 rounded-full text-emerald-700 ring-4 ring-emerald-50">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">
                사진들을 이곳에 드래그하거나 클릭하여 선택하세요
              </p>
              <p className="text-xs text-slate-500 mt-1">
                JPG, JPEG, PNG, HEIC 포맷 지원 (스마트폰 야외 촬영 사진 추천)
              </p>
            </div>
            <div className="pt-1 flex items-center space-x-2">
              <span className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
                📁 컴퓨터/모바일 파일 선택
              </span>
              {photos.length === 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLoadSample();
                  }}
                  className="bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                  <span>샘플 데이터로 시연해보기</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Uploaded Summary Badges */}
      {photos.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-100 p-3 rounded-xl flex items-center space-x-3">
            <div className="bg-slate-200 p-2 rounded-lg text-slate-700">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">총 업로드 사진</div>
              <div className="text-lg font-bold text-slate-900">{photos.length}장</div>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center space-x-3">
            <div className="bg-emerald-200/80 p-2 rounded-lg text-emerald-800">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-emerald-700 font-medium">GPS 경로 지도 반영</div>
              <div className="text-lg font-bold text-emerald-900">{validGpsPhotos.length}장</div>
            </div>
          </div>

          <div className={`p-3 rounded-xl flex items-center space-x-3 border ${
            noGpsPhotos.length > 0
              ? 'bg-amber-50 border-amber-200'
              : 'bg-slate-50 border-slate-100 opacity-60'
          }`}>
            <div className={`p-2 rounded-lg ${
              noGpsPhotos.length > 0 ? 'bg-amber-200/80 text-amber-900' : 'bg-slate-200 text-slate-500'
            }`}>
              <MapPinOff className="w-5 h-5" />
            </div>
            <div>
              <div className={`text-xs font-medium ${noGpsPhotos.length > 0 ? 'text-amber-800' : 'text-slate-500'}`}>
                GPS 정보 없음
              </div>
              <div className={`text-lg font-bold ${noGpsPhotos.length > 0 ? 'text-amber-950' : 'text-slate-600'}`}>
                {noGpsPhotos.length}장
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Warning Alert for Photos without GPS */}
      {noGpsPhotos.length > 0 && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start space-x-3 text-xs sm:text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold text-amber-950">
              알림: 아래 {noGpsPhotos.length}장의 사진은 GPS 위치 데이터가 없어 지도에 표시되지 않습니다.
            </div>
            <p className="mt-0.5 text-amber-800 text-xs">
              (스마트폰 카메라이더라도 위치 권한이 꺼져 있었거나 캡처 이미지인 경우 GPS가 기록되지 않을 수 있습니다.)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
              {noGpsPhotos.map((p) => (
                <span
                  key={p.id}
                  className="bg-amber-100 border border-amber-300 text-amber-900 text-[11px] px-2 py-0.5 rounded font-mono"
                >
                  {p.filename}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
