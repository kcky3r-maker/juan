import React from 'react';
import { ShieldCheck, HardDrive, EyeOff, Lock, X, Check } from 'lucide-react';

interface PrivacyInfoModalProps {
  onClose: () => void;
}

export const PrivacyInfoModal: React.FC<PrivacyInfoModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-lg">학생 개인정보 및 보안 지침</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700">
          
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start space-x-3 text-emerald-950">
            <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">100% 브라우저 내 로컬 처리</div>
              <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                업로드한 사진 파일과 추출된 위치 좌표는 사용자의 웹 브라우저 메모리 안에서만 처리됩니다. 어떠한 외부 서버나 클라우드로 사진이 전송되지 않습니다.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg shrink-0 mt-0.5">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <div className="font-bold text-slate-900">학생 이름 및 학번 입력 불가 (별명 사용)</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  개인 식별 정보를 요구하지 않으며, 팀구분을 위해 필요한 경우 별명(예: 생태탐사 1조)만 입력하도록 되어 있습니다.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg shrink-0 mt-0.5">
                <HardDrive className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <div className="font-bold text-slate-900">해당 기기에만 임시 저장</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  입력한 내용 및 사진 메타데이터는 오직 사용 중인 기기에만 기기 내 저장소(LocalStorage/IndexedDB) 방식으로 보관됩니다.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg shrink-0 mt-0.5">
                <EyeOff className="w-4 h-4 stroke-[3]" />
              </div>
              <div>
                <div className="font-bold text-slate-900">내보내기 정보 사전 안내</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  CSV 또는 JSON 내보내기 시 다운로드 파일에 어떤 정보(파일명, 위도, 경도, 촬영시각)가 나가는지 화면에 투명하게 미리 보여줍니다.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 text-right">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs sm:text-sm"
          >
            확인 및 닫기
          </button>
        </div>

      </div>
    </div>
  );
};
