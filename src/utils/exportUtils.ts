import { GroupInfo, PhotoGpsData } from '../types';

export function exportToCsv(photos: PhotoGpsData[], groupInfo: GroupInfo): void {
  const validPhotos = photos.filter((p) => p.hasGps && p.latitude !== null && p.longitude !== null);
  
  if (validPhotos.length === 0) {
    alert('내보낼 GPS 데이터가 있는 사진이 없습니다.');
    return;
  }

  // UTF-8 BOM for Excel compatibility in Korean environment
  let csvContent = '\uFEFF';
  
  // Header Info
  csvContent += `# 야외 수업 사진 GPS 경로 데이터\n`;
  csvContent += `# 수업/탐사명: ${groupInfo.classTitle || '야외 생태 탐사'}\n`;
  csvContent += `# 조/별명: ${groupInfo.groupAlias || '미지정 조'}\n`;
  csvContent += `# 내보낸 날짜: ${new Date().toLocaleString('ko-KR')}\n`;
  csvContent += `# 개인정보 안내: 학생 이름 및 학번 정보는 포함되어 있지 않습니다.\n\n`;

  // CSV Columns
  const headers = ['순번', '파일명', '촬영 시각', '위도 (Latitude)', '경도 (Longitude)', '고도 (m)', '카카오지도 링크', '네이버지도 링크', '구글지도 링크'];
  csvContent += headers.join(',') + '\n';

  validPhotos.forEach((p, idx) => {
    const seq = idx + 1;
    const filename = `"${p.filename.replace(/"/g, '""')}"`;
    const timeStr = `"${p.dateTimeString}"`;
    const lat = p.latitude?.toFixed(6) || '';
    const lng = p.longitude?.toFixed(6) || '';
    const alt = p.altitude !== null && p.altitude !== undefined ? p.altitude.toFixed(1) : '-';
    
    const kakaoMap = `"https://map.kakao.com/link/map/${p.latitude},${p.longitude}"`;
    const naverMap = `"https://map.naver.com/v5/search/${p.latitude},${p.longitude}"`;
    const googleMap = `"https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}"`;

    const row = [seq, filename, timeStr, lat, lng, alt, kakaoMap, naverMap, googleMap];
    csvContent += row.join(',') + '\n';
  });

  downloadFile(csvContent, `field_trip_gps_${groupInfo.groupAlias || 'data'}_${formatDateForFilename(new Date())}.csv`, 'text/csv;charset=utf-8;');
}

export function exportToJson(photos: PhotoGpsData[], groupInfo: GroupInfo): void {
  const validPhotos = photos.filter((p) => p.hasGps && p.latitude !== null && p.longitude !== null);

  if (validPhotos.length === 0) {
    alert('내보낼 GPS 데이터가 있는 사진이 없습니다.');
    return;
  }

  const exportData = {
    metadata: {
      app: '야외 수업 사진 GPS 경로 지도',
      classTitle: groupInfo.classTitle || '야외 생태 탐사',
      groupAlias: groupInfo.groupAlias || '미지정 조',
      notes: groupInfo.notes || '',
      exportedAt: new Date().toISOString(),
      privacyStatement: '본 데이터에는 학생 개인 식별정보(이름, 학번 등)가 포함되어 있지 않습니다.',
      totalPhotosUploaded: photos.length,
      validGpsCount: validPhotos.length,
    },
    routePoints: validPhotos.map((p, idx) => ({
      sequence: idx + 1,
      filename: p.filename,
      dateTime: p.dateTime ? p.dateTime.toISOString() : null,
      dateTimeFormatted: p.dateTimeString,
      latitude: p.latitude,
      longitude: p.longitude,
      altitudeMeters: p.altitude,
      mapLinks: {
        kakao: `https://map.kakao.com/link/map/${p.latitude},${p.longitude}`,
        naver: `https://map.naver.com/v5/search/${p.latitude},${p.longitude}`,
        google: `https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`,
      },
    })),
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  downloadFile(jsonString, `field_trip_gps_${groupInfo.groupAlias || 'data'}_${formatDateForFilename(new Date())}.json`, 'application/json');
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatDateForFilename(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}${m}${day}_${h}${min}`;
}
