import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapProviderId, PhotoGpsData } from '../types';
import { MAP_PROVIDERS } from '../utils/mapProviders';
import { Layers, Maximize2, Minimize2, Navigation, MapPin, Calendar, Clock, ExternalLink, Mountain } from 'lucide-react';

interface MapViewProps {
  photos: PhotoGpsData[];
  selectedPhotoId: string | null;
  activePlaybackIndex: number | null;
  selectedProvider: MapProviderId;
  onSelectProvider: (provider: MapProviderId) => void;
  onSelectPhoto: (photo: PhotoGpsData) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  photos,
  selectedPhotoId,
  activePlaybackIndex,
  selectedProvider,
  onSelectProvider,
  onSelectPhoto,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const polylineRef = useRef<L.Polyline | null>(null);
  const playbackMarkerRef = useRef<L.Marker | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showProviderMenu, setShowProviderMenu] = useState(false);

  // Filter and chronologically sort photos with valid GPS
  const validPhotos = photos
    .filter((p) => p.hasGps && p.latitude !== null && p.longitude !== null)
    .sort((a, b) => {
      const timeA = a.dateTime ? a.dateTime.getTime() : a.fileModifiedTime.getTime();
      const timeB = b.dateTime ? b.dateTime.getTime() : b.fileModifiedTime.getTime();
      return timeA - timeB;
    });

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Default center: Seoul / South Korea or first point
      const initialLat = validPhotos.length > 0 ? validPhotos[0].latitude! : 37.5665;
      const initialLng = validPhotos.length > 0 ? validPhotos[0].longitude! : 126.9780;
      const initialZoom = validPhotos.length > 0 ? 15 : 12;

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: initialZoom,
        zoomControl: false,
      });

      L.control.zoom({ position: 'topright' }).addTo(map);

      // Add default tile layer
      const provider = MAP_PROVIDERS[selectedProvider];
      const tileLayer = L.tileLayer(provider.url, {
        attribution: provider.attribution,
        maxZoom: provider.maxZoom,
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Handle Map Provider Tile Update
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    const provider = MAP_PROVIDERS[selectedProvider];

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
    }).addTo(map);
  }, [selectedProvider]);

  // 3. Render Route Polyline & Markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Clear existing markers & polylines
    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (validPhotos.length === 0) return;

    // Build route coordinates array
    const latLngs: L.LatLngExpression[] = validPhotos.map((p) => [p.latitude!, p.longitude!]);

    // Draw route polyline with gradient style / glow
    if (latLngs.length > 1) {
      const polyline = L.polyline(latLngs, {
        color: '#10b981', // emerald
        weight: 5,
        opacity: 0.85,
        dashArray: '8, 6',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);

      polylineRef.current = polyline;
    }

    // Add Numbered Custom HTML Markers
    validPhotos.forEach((photo, index) => {
      const isStart = index === 0;
      const isEnd = index === validPhotos.length - 1 && validPhotos.length > 1;
      const isSelected = photo.id === selectedPhotoId;

      const seqNumber = index + 1;
      let badgeLabel = `#${seqNumber}`;
      if (isStart) badgeLabel = `1 ▶ 출발`;
      else if (isEnd) badgeLabel = `${seqNumber} 🏁 도착`;

      let badgeBgClass = 'bg-emerald-600 border-white text-white';
      if (isStart) badgeBgClass = 'bg-blue-600 border-white text-white font-extrabold';
      if (isEnd) badgeBgClass = 'bg-rose-600 border-white text-white font-extrabold';
      if (isSelected) badgeBgClass = 'bg-amber-500 border-slate-900 text-slate-950 ring-4 ring-amber-300 font-extrabold scale-110';

      const customHtml = `
        <div class="relative group cursor-pointer flex flex-col items-center">
          <div class="px-2 py-1 rounded-full text-xs font-bold border-2 shadow-md flex items-center justify-center space-x-1 whitespace-nowrap transition-transform duration-200 ${badgeBgClass}">
            <span>${badgeLabel}</span>
          </div>
          <div class="w-2 h-2 bg-slate-900 rotate-45 -mt-1 shadow-sm"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-photo-marker',
        iconSize: [80, 36],
        iconAnchor: [40, 36],
        popupAnchor: [0, -32],
      });

      const marker = L.marker([photo.latitude!, photo.longitude!], { icon: customIcon }).addTo(map);

      // Popup Content on Marker Click
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 max-w-xs text-slate-900';
      popupContent.innerHTML = `
        <div class="rounded-lg overflow-hidden border border-slate-200 shadow-sm bg-white">
          <img src="${photo.previewUrl}" alt="${photo.filename}" class="w-full h-36 object-cover" />
          <div class="p-2.5">
            <div class="flex items-center justify-between text-xs font-bold text-emerald-700 mb-1">
              <span>촬영 순서 #${seqNumber}</span>
              ${photo.altitude ? `<span class="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">고도 ${photo.altitude}m</span>` : ''}
            </div>
            <div class="text-xs font-bold text-slate-800 truncate mb-1" title="${photo.filename}">
              ${photo.filename}
            </div>
            <div class="text-[11px] text-slate-600 flex items-center mb-1">
              <span class="mr-1">🕒</span> ${photo.dateTimeString}
            </div>
            <div class="text-[10px] font-mono text-slate-500 bg-slate-50 p-1 rounded border border-slate-100 mb-2">
              위도: ${photo.latitude?.toFixed(6)}° / 경도: ${photo.longitude?.toFixed(6)}°
            </div>
            <div class="grid grid-cols-2 gap-1 text-[11px] font-semibold">
              <a href="https://map.kakao.com/link/map/${photo.latitude},${photo.longitude}" target="_blank" rel="noreferrer" class="bg-amber-400 hover:bg-amber-500 text-slate-900 py-1 px-2 rounded text-center block text-[10px]">
                카카오지도 보기 ↗
              </a>
              <a href="https://www.google.com/maps/search/?api=1&query=${photo.latitude},${photo.longitude}" target="_blank" rel="noreferrer" class="bg-blue-600 hover:bg-blue-700 text-white py-1 px-2 rounded text-center block text-[10px]">
                구글지도 보기 ↗
              </a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, { maxWidth: 280, closeButton: true });

      marker.on('click', () => {
        onSelectPhoto(photo);
      });

      markersRef.current.set(photo.id, marker);
    });

    // Auto-fit Bounds to include all points
    if (latLngs.length > 0) {
      const bounds = L.latLngBounds(latLngs);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 17 });
    }
  }, [photos]);

  // 4. Handle Selected Photo Center / Popup
  useEffect(() => {
    if (!selectedPhotoId || !mapInstanceRef.current) return;
    const selectedPhoto = validPhotos.find((p) => p.id === selectedPhotoId);
    if (selectedPhoto && selectedPhoto.latitude && selectedPhoto.longitude) {
      const map = mapInstanceRef.current;
      map.flyTo([selectedPhoto.latitude, selectedPhoto.longitude], Math.max(map.getZoom(), 16), {
        duration: 0.8,
      });

      const marker = markersRef.current.get(selectedPhotoId);
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedPhotoId]);

  // 5. Handle Playback Animated Moving Marker
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (activePlaybackIndex !== null && validPhotos[activePlaybackIndex]) {
      const currentPhoto = validPhotos[activePlaybackIndex];
      const latLng: [number, number] = [currentPhoto.latitude!, currentPhoto.longitude!];

      if (!playbackMarkerRef.current) {
        const pulseHtml = `
          <div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-amber-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-6 w-6 bg-amber-500 border-2 border-white shadow-xl items-center justify-center text-[10px] font-extrabold text-slate-950">
              ▶
            </span>
          </div>
        `;
        const pulseIcon = L.divIcon({
          html: pulseHtml,
          className: 'playback-active-icon',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        playbackMarkerRef.current = L.marker(latLng, { icon: pulseIcon, zIndexOffset: 1000 }).addTo(map);
      } else {
        playbackMarkerRef.current.setLatLng(latLng);
      }

      // Smooth pan to moving point
      map.panTo(latLng, { animate: true });
    } else {
      if (playbackMarkerRef.current) {
        playbackMarkerRef.current.remove();
        playbackMarkerRef.current = null;
      }
    }
  }, [activePlaybackIndex]);

  const fitAllBounds = () => {
    if (!mapInstanceRef.current || validPhotos.length === 0) return;
    const latLngs: L.LatLngExpression[] = validPhotos.map((p) => [p.latitude!, p.longitude!]);
    mapInstanceRef.current.fitBounds(L.latLngBounds(latLngs), { padding: [50, 50] });
  };

  return (
    <div className={`relative bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-800 transition-all ${
      isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[480px] sm:h-[560px] lg:h-[620px]'
    }`}>
      
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Control Overlay Top Bar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        
        {/* Left Badge: Photo Route Status */}
        <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-white px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2 text-xs font-semibold">
          <Navigation className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            {validPhotos.length > 0
              ? `탐사 경로 총 ${validPhotos.length}개 지점 연동`
              : '사진을 업로드하면 지도가 자동 동기화됩니다'}
          </span>
        </div>

        {/* Right Buttons: Map Layer Selector & Fit Bounds & Fullscreen */}
        <div className="pointer-events-auto flex items-center space-x-2">
          
          {/* Map Layer Dropdown Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowProviderMenu(!showProviderMenu)}
              className="bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-1.5 text-xs font-semibold transition-colors"
              title="지도 종류 선택"
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">{MAP_PROVIDERS[selectedProvider].name}</span>
            </button>

            {showProviderMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl p-1.5 text-xs text-white z-20 backdrop-blur-md">
                <div className="px-2 py-1 font-bold text-slate-400 border-b border-slate-800 mb-1">
                  지도 스타일 선택
                </div>
                {(Object.keys(MAP_PROVIDERS) as MapProviderId[]).map((key) => {
                  const p = MAP_PROVIDERS[key];
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        onSelectProvider(key);
                        setShowProviderMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors ${
                        selectedProvider === key
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'hover:bg-slate-800 text-slate-200'
                      }`}
                    >
                      <span>{p.name}</span>
                      {selectedProvider === key && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Fit Bounds Button */}
          {validPhotos.length > 0 && (
            <button
              onClick={fitAllBounds}
              className="bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 px-3 py-1.5 rounded-xl shadow-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
              title="전체 사진 위치를 한눈에 보도록 지도 위치 맞춤"
            >
              <Mountain className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">전체 영역</span>
            </button>
          )}

          {/* Fullscreen Button */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 p-2 rounded-xl shadow-lg transition-colors"
            title={isFullscreen ? '축소 화면' : '지도 전체 화면'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* No GPS photos prompt overlay when empty */}
      {validPhotos.length === 0 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-xs text-white p-6 text-center pointer-events-none">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl max-w-sm shadow-2xl space-y-3 pointer-events-auto">
            <div className="bg-emerald-500/20 text-emerald-400 p-3 rounded-xl w-12 h-12 mx-auto flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-100">등록된 GPS 좌표 사진이 없습니다</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              위의 사진 업로드 영역에서 야외 수업 중 촬영한 사진을 선택하시면, 위도·경도가 자동으로 파싱되어 지도 위에 탐사 경로가 표시됩니다.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
