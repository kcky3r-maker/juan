import ExifReader from 'exifreader';
import { PhotoGpsData } from '../types';

export async function parsePhotoExif(file: File): Promise<PhotoGpsData> {
  const id = `photo_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const previewUrl = URL.createObjectURL(file);
  const fileModifiedTime = new Date(file.lastModified);

  try {
    const arrayBuffer = await file.arrayBuffer();
    // ExifReader expanded format gives structured tags.gps and tags.exif
    const tags = ExifReader.load(arrayBuffer, { expanded: true });

    let latitude: number | null = null;
    let longitude: number | null = null;
    let altitude: number | null = null;
    let dateTime: Date | null = null;
    let dateTimeString = '';
    let hasGps = false;

    // Extract GPS
    if (tags.gps && typeof tags.gps.Latitude === 'number' && typeof tags.gps.Longitude === 'number') {
      latitude = tags.gps.Latitude;
      longitude = tags.gps.Longitude;
      if (typeof tags.gps.Altitude === 'number') {
        altitude = Math.round(tags.gps.Altitude * 10) / 10;
      }
      hasGps = true;
    }

    // Extract Timestamp
    if (tags.exif && tags.exif.DateTimeOriginal) {
      const dtStr = tags.exif.DateTimeOriginal.description;
      dateTime = parseExifDate(dtStr);
      if (dateTime) {
        dateTimeString = formatKoreanDate(dateTime);
      }
    }

    if (!dateTime && tags.exif && tags.exif.DateTime) {
      const dtStr = tags.exif.DateTime.description;
      dateTime = parseExifDate(dtStr);
      if (dateTime) {
        dateTimeString = formatKoreanDate(dateTime);
      }
    }

    // Fallback to file modified time if no EXIF time tag
    if (!dateTime) {
      dateTime = fileModifiedTime;
      dateTimeString = formatKoreanDate(fileModifiedTime) + ' (파일 수정 시각)';
    }

    return {
      id,
      filename: file.name,
      fileSize: file.size,
      previewUrl,
      hasGps,
      latitude,
      longitude,
      altitude,
      dateTime,
      dateTimeString,
      fileModifiedTime,
      errorReason: hasGps ? undefined : 'GPS 위도/경도 데이터가 사진에 포함되어 있지 않습니다.',
    };
  } catch (err) {
    console.warn(`EXIF reading failed for ${file.name}:`, err);
    return {
      id,
      filename: file.name,
      fileSize: file.size,
      previewUrl,
      hasGps: false,
      latitude: null,
      longitude: null,
      altitude: null,
      dateTime: fileModifiedTime,
      dateTimeString: formatKoreanDate(fileModifiedTime) + ' (파일 수정 시각)',
      fileModifiedTime,
      errorReason: 'EXIF 메타데이터를 읽을 수 없는 파일 형식입니다.',
    };
  }
}

function parseExifDate(str?: string): Date | null {
  if (!str) return null;
  // EXIF date format is usually "YYYY:MM:DD HH:MM:SS"
  const formatted = str.trim().replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3');
  const d = new Date(formatted);
  return isNaN(d.getTime()) ? null : d;
}

function formatKoreanDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
