import { PhotoGpsData } from '../types';

function createSvgDataUrl(title: string, badge: string, bgColor1: string, bgColor2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgColor1}" />
        <stop offset="100%" stop-color="${bgColor2}" />
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g)" rx="12" />
    <!-- Outdoor Nature Scene Graphics -->
    <path d="M 0 320 Q 150 220, 300 320 T 600 300 L 600 400 L 0 400 Z" fill="#047857" opacity="0.4" />
    <path d="M 0 350 Q 200 280, 400 360 T 600 340 L 600 400 L 0 400 Z" fill="#065f46" opacity="0.6" />
    <circle cx="500" cy="90" r="45" fill="#fef08a" opacity="0.8" />
    <rect x="30" y="30" width="140" height="36" rx="18" fill="rgba(255,255,255,0.9)" />
    <text x="100" y="53" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">${badge}</text>
    <text x="300" y="210" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="middle" drop-shadow="0 2px 4px rgba(0,0,0,0.5)">${title}</text>
    <text x="300" y="250" font-family="sans-serif" font-size="15" fill="#e2e8f0" text-anchor="middle">야외 생태 탐사 수업 관찰 사진</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getSampleFieldTripPhotos(): PhotoGpsData[] {
  const baseDate = new Date();
  baseDate.setHours(10, 0, 0, 0); // Today 10:00 AM

  const points = [
    {
      id: 'sample_1',
      filename: '01_탐사입구_안내판.jpg',
      title: '1. 남산 생태 탐사로 입구',
      badge: '지점 1 (출발)',
      lat: 37.5512,
      lng: 126.9882,
      alt: 142.5,
      timeOffsetMinutes: 0,
      bg1: '#0284c7',
      bg2: '#0369a1',
    },
    {
      id: 'sample_2',
      filename: '02_소나무군락지_관찰.jpg',
      title: '2. 소나무 군락지 관찰',
      badge: '지점 2',
      lat: 37.5528,
      lng: 126.9895,
      alt: 168.0,
      timeOffsetMinutes: 18,
      bg1: '#059669',
      bg2: '#047857',
    },
    {
      id: 'sample_3',
      filename: '03_야생화_표본촬영.jpg',
      title: '3. 자생 야생화 식생 조사',
      badge: '지점 3',
      lat: 37.5545,
      lng: 126.9912,
      alt: 195.2,
      timeOffsetMinutes: 37,
      bg1: '#d97706',
      bg2: '#b45309',
    },
    {
      id: 'sample_4',
      filename: '04_전망대_토양측정.jpg',
      title: '4. 야외 전망대 토양 pH 측정',
      badge: '지점 4',
      lat: 37.5521,
      lng: 126.9938,
      alt: 230.8,
      timeOffsetMinutes: 55,
      bg1: '#7c3aed',
      bg2: '#6d28d9',
    },
    {
      id: 'sample_5',
      filename: '05_정상도착_단체사진.jpg',
      title: '5. 탐사 종료 및 토론 지점',
      badge: '지점 5 (도착)',
      lat: 37.5515,
      lng: 126.9950,
      alt: 243.1,
      timeOffsetMinutes: 72,
      bg1: '#e11d48',
      bg2: '#be123c',
    },
    {
      id: 'sample_nogps',
      filename: '06_메모장_캡처(GPS없음).jpg',
      title: '실험 필기 메모 (GPS 미포함)',
      badge: 'GPS 없음',
      lat: null,
      lng: null,
      alt: null,
      timeOffsetMinutes: 80,
      bg1: '#475569',
      bg2: '#334155',
      hasGps: false,
    },
  ];

  return points.map((p) => {
    const dt = new Date(baseDate.getTime() + p.timeOffsetMinutes * 60 * 1000);
    const dateStr = dt.getFullYear() + '-' +
      String(dt.getMonth() + 1).padStart(2, '0') + '-' +
      String(dt.getDate()).padStart(2, '0') + ' ' +
      String(dt.getHours()).padStart(2, '0') + ':' +
      String(dt.getMinutes()).padStart(2, '0') + ':00';

    const isValidGps = p.hasGps !== false && p.lat !== null && p.lng !== null;

    return {
      id: p.id,
      filename: p.filename,
      fileSize: 2450000 + Math.floor(Math.random() * 500000),
      previewUrl: createSvgDataUrl(p.title, p.badge, p.bg1, p.bg2),
      hasGps: isValidGps,
      latitude: p.lat,
      longitude: p.lng,
      altitude: p.alt,
      dateTime: dt,
      dateTimeString: dateStr,
      fileModifiedTime: dt,
      errorReason: isValidGps ? undefined : '이 파일에는 GPS 위도/경도 데이터가 포함되어 있지 않습니다.',
    };
  });
}
