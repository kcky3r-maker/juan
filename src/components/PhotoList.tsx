import React, { useState } from 'react';
import { PhotoGpsData } from '../types';
import { MapPin, MapPinOff, Clock, Calendar, ArrowUpDown, ExternalLink, Image as ImageIcon, CheckCircle, Info, X, Compass } from 'lucide-react';

interface PhotoListProps {
  photos: PhotoGpsData[];
  selectedPhotoId: string | null;
  onSelectPhoto: (photo: PhotoGpsData) => void;
  onOpenExportModal: () => void;
}

export const PhotoList: React.FC<PhotoListProps> = ({
  photos,
  selectedPhotoId,
  onSelectPhoto,
  onOpenExportModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'gps' | 'nogps'>('all');
  const [sortBy, setSortBy] = useState<'time' | 'name'>('time');
  const [detailPhoto, setDetailPhoto] = useState<PhotoGpsData | null>(null);

  if (photos.length === 0) return null;

  // 1. Sort Photos
  const sortedPhotos = [...photos].sort((a, b) => {
    if (sortBy === 'time') {
      const timeA = a.dateTime ? a.dateTime.getTime() : a.fileModifiedTime.getTime();
      const timeB = b.dateTime ? b.dateTime.getTime() : b.fileModifiedTime.getTime();
      return timeA - timeB;
    } else {
      return a.filename.localeCompare(b.filename);
    }
  });

  // 2. Filter Photos
  const filteredPhotos = sortedPhotos.filter((p) => {
    if (filter === 'gps') return p.hasGps;
    if (filter === 'nogps') return !p.hasGps;
    return true;
  });

  // Count indices for GPS photos chronologically
  const gpsPhotosOrder = sortedPhotos.filter((p) => p.hasGps);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
      
      {/* Top Bar Filter & Export Button */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
        
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600" />
            야외 탐사 사진 및 GPS 위치 목록 ({filteredPhotos.length}장)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            사진 카드를 클릭하면 지도가 해당 촬영 장소로 즉시 이동합니다.
          </p>
        </div>

        {/* Filter Tabs & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Tab Filter */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              전체 ({photos.length})
            </button>
            <button
              onClick={() => setFilter('gps')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === 'gps' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GPS 경로 ({photos.filter((p) => p.hasGps).length})
            </button>
            <button
              onClick={() => setFilter('nogps')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                filter === 'nogps' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GPS 없음 ({photos.filter((p) => !p.hasGps).length})
            </button>
          </div>

          {/* Sort Selector */}
          <button
            onClick={() => setSortBy(sortBy === 'time' ? 'name' : 'time')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 border border-slate-200 transition-colors"
            title="정렬 방식 변경"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>{sortBy === 'time' ? '촬영시각순' : '파일명순'}</span>
          </button>

          {/* Export Data Button */}
          <button
            onClick={onOpenExportModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-600/20 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span>GPS 데이터 내보내기 (CSV/JSON)</span>
          </button>

        </div>
      </div>

      {/* Photos Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredPhotos.map((photo) => {
          const isSelected = photo.id === selectedPhotoId;
          const gpsSeqIndex = gpsPhotosOrder.findIndex((p) => p.id === photo.id);
          const seqNumber = gpsSeqIndex >= 0 ? gpsSeqIndex + 1 : null;

          return (
            <div
              key={photo.id}
              onClick={() => {
                onSelectPhoto(photo);
              }}
              className={`group relative rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col bg-white ${
                isSelected
                  ? 'border-emerald-500 ring-2 ring-emerald-500/30 shadow-lg scale-[1.01]'
                  : 'border-slate-200 hover:border-emerald-300 hover:shadow-md'
              }`}
            >
              {/* Photo Image Container */}
              <div className="relative h-44 bg-slate-900 overflow-hidden">
                <img
                  src={photo.previewUrl}
                  alt={photo.filename}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Badge Number overlay */}
                {photo.hasGps && seqNumber !== null && (
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/85 backdrop-blur-md text-emerald-400 border border-emerald-500/40 text-xs font-extrabold px-2.5 py-1 rounded-full shadow-md flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>순서 #{seqNumber}</span>
                  </div>
                )}

                {!photo.hasGps && (
                  <div className="absolute top-2.5 left-2.5 bg-amber-950/90 text-amber-300 border border-amber-500/40 text-xs font-bold px-2.5 py-1 rounded-full shadow-md flex items-center space-x-1">
                    <MapPinOff className="w-3 h-3 text-amber-400" />
                    <span>GPS 없음</span>
                  </div>
                )}

                {/* Inspect Detail Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDetailPhoto(photo);
                  }}
                  className="absolute bottom-2.5 right-2.5 bg-slate-900/80 hover:bg-slate-900 text-white p-1.5 rounded-lg text-xs backdrop-blur-md border border-slate-700 transition-colors opacity-90 hover:opacity-100"
                  title="사진 메타데이터 상세보기"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Meta Content */}
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800 truncate mb-1" title={photo.filename}>
                    {photo.filename}
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center space-x-1 mb-2">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{photo.dateTimeString}</span>
                  </div>
                </div>

                {/* GPS Coordinates & Altitude */}
                {photo.hasGps ? (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-600 bg-emerald-50/60 p-2 rounded-xl border border-emerald-100">
                    <div className="flex items-center justify-between font-bold text-emerald-900 mb-0.5">
                      <span>위도: {photo.latitude?.toFixed(5)}°</span>
                      <span>경도: {photo.longitude?.toFixed(5)}°</span>
                    </div>
                    {photo.altitude && (
                      <div className="text-[10px] text-emerald-700">
                        고도: 약 {photo.altitude}m
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-100">
                    {photo.errorReason || '위치 정보가 없는 파일입니다.'}
                  </div>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Modal for Photo EXIF Detail Inspection */}
      {detailPhoto && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            
            {/* Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-emerald-400" />
                <span>사진 정보 상세 메타데이터</span>
              </h3>
              <button
                onClick={() => setDetailPhoto(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 max-h-[80vh] overflow-y-auto space-y-4">
              <img
                src={detailPhoto.previewUrl}
                alt={detailPhoto.filename}
                className="w-full h-56 object-contain bg-slate-950 rounded-xl border border-slate-800"
              />

              <div className="space-y-2 text-xs sm:text-sm text-slate-700">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-semibold text-slate-500">파일명</span>
                  <span className="font-bold text-slate-900 truncate max-w-[200px]">{detailPhoto.filename}</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-semibold text-slate-500">촬영/수정 시각</span>
                  <span className="font-mono text-slate-800">{detailPhoto.dateTimeString}</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-semibold text-slate-500">파일 크기</span>
                  <span className="font-mono text-slate-800">{(detailPhoto.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-semibold text-slate-500">GPS 수신 여부</span>
                  <span className={`font-bold ${detailPhoto.hasGps ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {detailPhoto.hasGps ? '✓ 정상 수신 (지도 반영)' : '✕ GPS 정보 없음'}
                  </span>
                </div>

                {detailPhoto.hasGps && (
                  <>
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="font-semibold text-slate-500">위도 (Latitude)</span>
                      <span className="font-mono font-bold text-slate-900">{detailPhoto.latitude}°</span>
                    </div>

                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="font-semibold text-slate-500">경도 (Longitude)</span>
                      <span className="font-mono font-bold text-slate-900">{detailPhoto.longitude}°</span>
                    </div>

                    {detailPhoto.altitude && (
                      <div className="flex justify-between py-1.5 border-b border-slate-100">
                        <span className="font-semibold text-slate-500">고도 (Altitude)</span>
                        <span className="font-mono font-bold text-slate-900">{detailPhoto.altitude}m</span>
                      </div>
                    )}

                    <div className="pt-2">
                      <span className="block font-semibold text-slate-500 mb-2">외부 지도 앱 검색 링크</span>
                      <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                        <a
                          href={`https://map.kakao.com/link/map/${detailPhoto.latitude},${detailPhoto.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-amber-400 hover:bg-amber-500 text-slate-950 py-2 rounded-xl text-center block"
                        >
                          카카오 지도 보기 ↗
                        </a>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${detailPhoto.latitude},${detailPhoto.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-center block"
                        >
                          구글 지도 보기 ↗
                        </a>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 text-right">
              <button
                onClick={() => setDetailPhoto(null)}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-5 py-2 rounded-xl text-xs sm:text-sm"
              >
                닫기
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
