import React, { useEffect } from 'react';
import { PhotoGpsData, PlaybackState } from '../types';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, FastForward, Clock, MapPin, Gauge } from 'lucide-react';

interface RoutePlayerProps {
  validPhotos: PhotoGpsData[];
  playbackState: PlaybackState;
  onUpdatePlaybackState: (state: PlaybackState) => void;
  onSelectPhoto: (photo: PhotoGpsData) => void;
}

export const RoutePlayer: React.FC<RoutePlayerProps> = ({
  validPhotos,
  playbackState,
  onUpdatePlaybackState,
  onSelectPhoto,
}) => {
  if (validPhotos.length < 2) return null;

  const currentPhoto = validPhotos[playbackState.currentIndex] || validPhotos[0];

  // Animation Timer Hook
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    if (playbackState.isPlaying) {
      // Calculate interval in ms based on speed (e.g., 2000ms / speed)
      const intervalMs = Math.max(300, 2400 / playbackState.speed);

      timer = setInterval(() => {
        if (playbackState.currentIndex < validPhotos.length - 1) {
          const nextIdx = playbackState.currentIndex + 1;
          onUpdatePlaybackState({
            ...playbackState,
            currentIndex: nextIdx,
          });
          onSelectPhoto(validPhotos[nextIdx]);
        } else {
          // Reached end of route
          onUpdatePlaybackState({
            ...playbackState,
            isPlaying: false,
          });
        }
      }, intervalMs);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [playbackState, validPhotos]);

  const togglePlay = () => {
    // If at end, reset to 0 before playing
    let nextIdx = playbackState.currentIndex;
    if (nextIdx >= validPhotos.length - 1 && !playbackState.isPlaying) {
      nextIdx = 0;
    }
    onUpdatePlaybackState({
      ...playbackState,
      currentIndex: nextIdx,
      isPlaying: !playbackState.isPlaying,
    });
    onSelectPhoto(validPhotos[nextIdx]);
  };

  const handleReset = () => {
    onUpdatePlaybackState({
      ...playbackState,
      isPlaying: false,
      currentIndex: 0,
    });
    onSelectPhoto(validPhotos[0]);
  };

  const handleStep = (direction: 'prev' | 'next') => {
    let newIdx = playbackState.currentIndex + (direction === 'next' ? 1 : -1);
    if (newIdx < 0) newIdx = 0;
    if (newIdx >= validPhotos.length) newIdx = validPhotos.length - 1;

    onUpdatePlaybackState({
      ...playbackState,
      currentIndex: newIdx,
    });
    onSelectPhoto(validPhotos[newIdx]);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    onUpdatePlaybackState({
      ...playbackState,
      currentIndex: val,
    });
    onSelectPhoto(validPhotos[val]);
  };

  const handleSpeedChange = (speed: number) => {
    onUpdatePlaybackState({
      ...playbackState,
      speed,
    });
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-xl border border-slate-800">
      
      {/* Header Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center space-x-2">
          <div className="bg-amber-500/20 text-amber-400 p-1.5 rounded-lg">
            <Play className="w-4 h-4 fill-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100">탐사 경로 순서 재생 애니메이션</h3>
            <p className="text-[11px] text-slate-400">사진이 촬영된 시각 순서대로 이동 경로를 재구성하여 보여줍니다.</p>
          </div>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center space-x-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
          <Gauge className="w-3.5 h-3.5 text-slate-400 ml-1 mr-0.5" />
          {[1, 2, 4, 8].map((s) => (
            <button
              key={s}
              onClick={() => handleSpeedChange(s)}
              className={`text-xs px-2 py-0.5 rounded font-bold transition-colors ${
                playbackState.speed === s
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Active Photo Info & Progress */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 mb-3 flex items-center space-x-3">
        <img
          src={currentPhoto.previewUrl}
          alt={currentPhoto.filename}
          className="w-14 h-14 object-cover rounded-lg border border-slate-600 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
              지점 #{playbackState.currentIndex + 1} / 총 {validPhotos.length}개
            </span>
            <span className="text-xs font-mono text-slate-400 flex items-center">
              <Clock className="w-3 h-3 mr-1 text-slate-500" />
              {currentPhoto.dateTimeString}
            </span>
          </div>
          <div className="text-xs font-bold text-slate-100 truncate mt-1">
            {currentPhoto.filename}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center space-x-2">
            <span>위도: {currentPhoto.latitude?.toFixed(5)}°</span>
            <span>경도: {currentPhoto.longitude?.toFixed(5)}°</span>
            {currentPhoto.altitude && <span>고도: {currentPhoto.altitude}m</span>}
          </div>
        </div>
      </div>

      {/* Progress Slider */}
      <div className="space-y-1 mb-4">
        <input
          type="range"
          min={0}
          max={validPhotos.length - 1}
          value={playbackState.currentIndex}
          onChange={handleSliderChange}
          className="w-full accent-amber-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 font-mono px-1">
          <span>출발 (#1)</span>
          <span>{Math.round(((playbackState.currentIndex + 1) / validPhotos.length) * 100)}% 진행</span>
          <span>도착 (#{validPhotos.length})</span>
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="flex items-center justify-center space-x-3">
        <button
          onClick={handleReset}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
          title="처음으로 되돌리기"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => handleStep('prev')}
          disabled={playbackState.currentIndex === 0}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 rounded-xl border border-slate-700 transition-colors"
          title="이전 지점"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={togglePlay}
          className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/20 flex items-center space-x-2 transition-all"
        >
          {playbackState.isPlaying ? (
            <>
              <Pause className="w-5 h-5 fill-slate-950" />
              <span>일시정지</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-slate-950" />
              <span>{playbackState.currentIndex >= validPhotos.length - 1 ? '처음부터 재생' : '경로 재생'}</span>
            </>
          )}
        </button>

        <button
          onClick={() => handleStep('next')}
          disabled={playbackState.currentIndex === validPhotos.length - 1}
          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 rounded-xl border border-slate-700 transition-colors"
          title="다음 지점"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
