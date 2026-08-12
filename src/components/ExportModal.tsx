import React, { useState } from 'react';
import { GroupInfo, PhotoGpsData } from '../types';
import { exportToCsv, exportToJson } from '../utils/exportUtils';
import { Download, ShieldCheck, FileSpreadsheet, FileCode, CheckCircle2, X, AlertCircle } from 'lucide-react';

interface ExportModalProps {
  photos: PhotoGpsData[];
  groupInfo: GroupInfo;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  photos,
  groupInfo,
  onClose,
}) => {
  const [downloadFormat, setDownloadFormat] = useState<'csv' | 'json'>('csv');
  const validPhotos = photos.filter((p) => p.hasGps && p.latitude !== null && p.longitude !== null);

  const handleExport = () => {
    if (downloadFormat === 'csv') {
      exportToCsv(photos, groupInfo);
    } else {
      exportToJson(photos, groupInfo);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-lg">GPS 탐사 경로 데이터 내보내기</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          
          {/* Privacy Notice Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start space-x-3 text-xs sm:text-sm text-emerald-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-emerald-950">개인정보 보호 안내</div>
              <p className="mt-1 text-emerald-800 text-xs leading-relaxed">
                다운로드되는 파일에는 사진 파일명, 촬영 시각, GPS 위도/경도/고도만 저장되며, 학생 이름·학번 등 어떠한 신원 정보도 내보내지 않습니다.
              </p>
            </div>
          </div>

          {/* Group Info Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-slate-500">조/팀 별명: </span>
              <span className="font-bold text-slate-900">{groupInfo.groupAlias || '미지정 (생태탐사팀)'}</span>
            </div>
            <div>
              <span className="text-slate-500">유효 GPS 포인터: </span>
              <span className="font-bold text-emerald-700">{validPhotos.length}개 지점</span>
            </div>
          </div>

          {/* Format Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">파일 내보내기 형식 선택</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDownloadFormat('csv')}
                className={`p-3.5 rounded-xl border-2 text-left flex items-start space-x-3 transition-all ${
                  downloadFormat === 'csv'
                    ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <FileSpreadsheet className={`w-6 h-6 shrink-0 ${downloadFormat === 'csv' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">CSV 엑셀 파일</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">엑셀, 한셀, 구글 스프레드시트 호환</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDownloadFormat('json')}
                className={`p-3.5 rounded-xl border-2 text-left flex items-start space-x-3 transition-all ${
                  downloadFormat === 'json'
                    ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <FileCode className={`w-6 h-6 shrink-0 ${downloadFormat === 'json' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">JSON 개발 데이터</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">GIS, 코딩, 연구 분석용 구조화 데이터</div>
                </div>
              </button>
            </div>
          </div>

          {/* Preview Table */}
          <div>
            <div className="text-xs font-bold text-slate-700 mb-2">내보낼 대표 위치 데이터 미리보기 (상위 3건)</div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-2">순번</th>
                    <th className="p-2">파일명</th>
                    <th className="p-2">촬영시각</th>
                    <th className="p-2">위도, 경도</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {validPhotos.slice(0, 3).map((p, idx) => (
                    <tr key={p.id}>
                      <td className="p-2 font-mono font-bold">#{idx + 1}</td>
                      <td className="p-2 truncate max-w-[120px]">{p.filename}</td>
                      <td className="p-2 text-slate-500">{p.dateTimeString}</td>
                      <td className="p-2 font-mono text-emerald-700">
                        {p.latitude?.toFixed(4)}, {p.longitude?.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                  {validPhotos.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-500">
                        GPS 데이터가 있는 사진이 업로드되지 않았습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 text-xs sm:text-sm font-semibold"
          >
            취소
          </button>
          <button
            onClick={handleExport}
            disabled={validPhotos.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl text-xs sm:text-sm flex items-center space-x-2 shadow-md shadow-emerald-600/20"
          >
            <Download className="w-4 h-4" />
            <span>{downloadFormat.toUpperCase()} 내보내기 다운로드</span>
          </button>
        </div>

      </div>
    </div>
  );
};
