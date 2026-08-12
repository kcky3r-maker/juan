export interface PhotoGpsData {
  id: string;
  filename: string;
  fileSize: number;
  previewUrl: string;
  hasGps: boolean;
  latitude: number | null;
  longitude: number | null;
  altitude?: number | null;
  dateTime: Date | null;
  dateTimeString: string;
  fileModifiedTime: Date;
  rawExif?: Record<string, string>;
  errorReason?: string;
}

export type MapProviderId = 'osm' | 'esri' | 'carto_light' | 'carto_dark' | 'opentopo';

export interface MapProviderConfig {
  id: MapProviderId;
  name: string;
  url: string;
  attribution: string;
  maxZoom: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  currentIndex: number;
  speed: number; // 1x, 2x, 4x, 8x
}

export interface GroupInfo {
  groupAlias: string;
  classTitle: string;
  notes: string;
}
