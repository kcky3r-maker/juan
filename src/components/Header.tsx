import React, { useState } from 'react';
import { GroupInfo } from '../types';
import { MapPin, ShieldCheck, Sparkles, HelpCircle, Users, BookOpen } from 'lucide-react';

interface HeaderProps {
  groupInfo: GroupInfo;
  onUpdateGroupInfo: (info: GroupInfo) => void;
  onLoadSample: () => void;
  onOpenPrivacyModal: () => void;
  photoCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  groupInfo,
  onUpdateGroupInfo,
  onLoadSample,
  onOpenPrivacyModal,
  photoCount,
}) => {
  const [isEditingInfo, setIsEditingInfo] = useState(false);

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Logo & Main Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg shadow-emerald-900/40 text-slate-950 flex items-center justify-center font-bold">
              <MapPin className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  야외 수업 사진 GPS 경로 지도
                </h1>
                <span className="hidden sm:inline-block bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  학생용 필드 노트
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center mt-0.5">
                <BookOpen className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                촬영 위치와 시각을 지도에 자동으로 연결하여 야외 탐사 동선을 시각화합니다.
              </p>
            </div>
          </div>

          {/* Group Alias & Privacy Badge & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Student Group Nickname Input */}
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-lg px-3 py-1.5 flex items-center space-x-2 text-xs sm:text-sm">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 leading-tight">탐사팀/별명 (이름·학번 금지)</span>
                <input
                  type="text"
                  placeholder="예: 생태탐사 1조"
                  value={groupInfo.groupAlias}
                  onChange={(e) => onUpdateGroupInfo({ ...groupInfo, groupAlias: e.target.value })}
                  className="bg-transparent border-none text-white font-medium text-xs sm:text-sm p-0 focus:outline-none focus:ring-0 w-28 sm:w-36 placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Privacy Protection Indicator Badge */}
            <button
              onClick={onOpenPrivacyModal}
              className="bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-600/40 text-emerald-200 text-xs px-3 py-2 rounded-lg flex items-center space-x-1.5 transition-colors"
              title="개인정보 보호 정책 확인"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold hidden sm:inline">100% 기기 내 처리</span>
              <span className="text-[10px] bg-emerald-800/60 text-emerald-200 px-1.5 py-0.5 rounded ml-1">안전</span>
            </button>

            {/* Sample Data Load Button */}
            <button
              onClick={onLoadSample}
              className="bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center space-x-1.5 transition-all shadow-sm"
              title="테스트용 샘플 야외탐사 사진 데이터 세트 불러오기"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>샘플 데이터</span>
            </button>

            {/* Help / Info Button */}
            <button
              onClick={onOpenPrivacyModal}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-lg transition-colors"
              title="도움말 및 안내"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
