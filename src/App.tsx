import React, { useState, useEffect } from 'react';
import { GroupInfo, MapProviderId, PhotoGpsData, PlaybackState } from './types';
import { getSampleFieldTripPhotos } from './utils/sampleData';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { MapView } from './components/MapView';
import { RoutePlayer } from './components/RoutePlayer';
import { PhotoList } from './components/PhotoList';
import { ExportModal } from './components/ExportModal';
import { PrivacyInfoModal } from './components/PrivacyInfoModal';
import { ShieldCheck, MapPin, Compass, AlertCircle, Sparkles, Footprints } from 'lucide-react';

export default function App() {
  const [photos, setPhotos] = useState<PhotoGpsData[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [mapProvider, setMapProvider] = useState<MapProviderId>('osm');

  const [groupInfo, setGroupInfo] = useState<GroupInfo>(() => {
    const saved = localStorage.getItem('field_trip_group_info');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      groupAlias: '생태탐사 1조',
      classTitle: '야외 환경 탐사 수업',
      notes: '',
    };
  });

  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentIndex: 0,
    speed: 1,
  });

  const [showExportModal, setShowExportModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Persist groupInfo in local device storage
  useEffect(() => {
    localStorage.setItem('field_trip_group_info', JSON.stringify(groupInfo));
  }, [groupInfo]);

  // Valid photos sorted chronologically for route & playback
  const validGpsPhotos = photos
    .filter((p) => p.hasGps && p.latitude !== null && p.longitude !== null)
    .sort((a, b) => {
      const timeA = a.dateTime ? a.dateTime.getTime() : a.fileModifiedTime.getTime();
      const timeB = b.dateTime ? b.dateTime.getTime() : b.fileModifiedTime.getTime();
      return timeA - timeB;
    });

  const handlePhotosAdded = (newPhotos: PhotoGpsData[]) => {
    setPhotos((prev) => [...prev, ...newPhotos]);
    if (!selectedPhotoId && newPhotos.length > 0) {
      const firstGps = newPhotos.find((p) => p.hasGps);
      if (firstGps) setSelectedPhotoId(firstGps.id);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('등록된 모든 사진과 경로 데이터를 초기화하시겠습니까?')) {
      setPhotos([]);
      setSelectedPhotoId(null);
      setPlaybackState({ isPlaying: false, currentIndex: 0, speed: 1 });
    }
  };

  const handleLoadSample = () => {
    const samples = getSampleFieldTripPhotos();
    setPhotos(samples);
    if (samples.length > 0) {
      setSelectedPhotoId(samples[0].id);
    }
  };

  const handleSelectPhoto = (photo: PhotoGpsData) => {
    setSelectedPhotoId(photo.id);
    // Sync playback index if in valid GPS photos list
    const validIdx = validGpsPhotos.findIndex((p) => p.id === photo.id);
    if (validIdx >= 0) {
      setPlaybackState((prev) => ({ ...prev, currentIndex: validIdx }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
      
      {/* Top Header Navigation */}
      <Header
        groupInfo={groupInfo}
        onUpdateGroupInfo={setGroupInfo}
        onLoadSample={handleLoadSample}
        onOpenPrivacyModal={() => setShowPrivacyModal(true)}
        photoCount={photos.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Privacy Assurance Bar */}
        <div className="bg-emerald-900 text-emerald-100 px-4 py-2.5 rounded-2xl border border-emerald-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>학생 정보 보호:</strong> 이름·학번 수집이 없으며, 모든 사진과 GPS 파싱은 100% 브라우저(내 기기) 내에서만 안전하게 실행됩니다.
            </span>
          </div>
          <button
            onClick={() => setShowPrivacyModal(true)}
            className="text-emerald-300 underline font-semibold hover:text-white self-start sm:self-auto shrink-0"
          >
            자세한 정책 보기 ↗
          </button>
        </div>

        {/* Top Section: Photo Upload Zone */}
        <UploadZone
          photos={photos}
          onPhotosAdded={handlePhotosAdded}
          onClearAll={handleClearAll}
          onLoadSample={handleLoadSample}
        />

        {/* Map & Route Playback Animation Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main Interactive Map (Takes 2 Columns on large screens) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center space-x-2">
                <Compass className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base sm:text-lg font-bold text-slate-800">
                  야외 수업 탐사 경로 지도
                </h2>
              </div>
              <div className="text-xs text-slate-500">
                {validGpsPhotos.length > 0 ? (
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                    총 {validGpsPhotos.length}개 위치 연결됨
                  </span>
                ) : (
                  <span>사진을 업로드하면 지도가 표시됩니다</span>
                )}
              </div>
            </div>

            <MapView
              photos={photos}
              selectedPhotoId={selectedPhotoId}
              activePlaybackIndex={playbackState.isPlaying || playbackState.currentIndex > 0 ? playbackState.currentIndex : null}
              selectedProvider={mapProvider}
              onSelectProvider={setMapProvider}
              onSelectPhoto={handleSelectPhoto}
            />
          </div>

          {/* Right Column: Route Animation Controls & Stats */}
          <div className="space-y-6">
            <RoutePlayer
              validPhotos={validGpsPhotos}
              playbackState={playbackState}
              onUpdatePlaybackState={setPlaybackState}
              onSelectPhoto={handleSelectPhoto}
            />

            {/* Quick Field Trip Summary Card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 space-y-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center space-x-2">
                <Footprints className="w-4 h-4 text-emerald-600" />
                <span>탐사 경로 요약 정보</span>
              </h3>
              
              {validGpsPhotos.length > 0 ? (
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">출발 시각</span>
                    <span className="font-bold font-mono text-slate-800">{validGpsPhotos[0].dateTimeString}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">도착 시각</span>
                    <span className="font-bold font-mono text-slate-800">{validGpsPhotos[validGpsPhotos.length - 1].dateTimeString}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">총 기록 지점</span>
                    <span className="font-bold text-emerald-700">{validGpsPhotos.length}개 사진 위치</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 py-2 text-center bg-slate-50 rounded-xl border border-slate-100">
                  사진을 업로드하면 탐사 시작/종료 시각과 지점 수가 집계됩니다.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Bottom Section: Photo List & Detail View */}
        <PhotoList
          photos={photos}
          selectedPhotoId={selectedPhotoId}
          onSelectPhoto={handleSelectPhoto}
          onOpenExportModal={() => setShowExportModal(true)}
        />

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="bg-emerald-500 text-slate-950 font-bold px-2 py-0.5 rounded text-[10px]">
              필드 스터디
            </span>
            <span className="text-slate-300 font-medium">야외 수업 사진 GPS 경로 지도 앱</span>
          </div>
          <div className="text-slate-400 text-center sm:text-right">
            학생 개별 기기 로컬 전용 처리 앱 • 외부 서버 업로드 없음
          </div>
        </div>
      </footer>

      {/* Export Modal */}
      {showExportModal && (
        <ExportModal
          photos={photos}
          groupInfo={groupInfo}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {/* Privacy Info Modal */}
      {showPrivacyModal && (
        <PrivacyInfoModal onClose={() => setShowPrivacyModal(false)} />
      )}

    </div>
  );
}
