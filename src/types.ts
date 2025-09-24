export type TransitionType =
  | 'fade'
  | 'slide_up'
  | 'slide_down'
  | 'slide_left'
  | 'slide_right'
  | 'zoom'
  | 'flip'
  | 'dissolve'
  | 'wipe'
  | 'cross-fade';

export type OrderingMode = 'alphabetical' | 'random' | 'date_newest' | 'date_oldest';

export type BorderStyle = 'solid' | 'dashed' | 'dotted';

export type PhotoFormat = 'jpeg' | 'png' | 'webp';

export interface BorderConfig {
  enabled: boolean;
  color?: string;
  thickness?: number;
  style?: BorderStyle;
}

export interface SlideshowCardConfig {
  type: 'custom:slideshow-card';
  media_folder: string;
  transition?: TransitionType;
  transition_duration?: number;
  display_duration?: number;
  ordering?: OrderingMode;
  border?: BorderConfig | null;
  auto_refresh_interval?: number;
}

export interface Photo {
  url: string;
  name: string;
  modified: number;
  format: PhotoFormat;
  loaded: boolean;
}

export interface SlideshowState {
  photos: Photo[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  progress: number;
}

export interface MediaItem {
  title: string;
  media_class: string;
  media_content_type: string;
  media_content_id: string;
  can_play: boolean;
  can_expand: boolean;
  thumbnail?: string;
  filesize?: number;
  last_modified?: string;
}

export interface MediaBrowseResponse {
  title: string;
  media_class: string;
  media_content_type: string;
  media_content_id: string;
  can_play: boolean;
  can_expand: boolean;
  children: MediaItem[];
}

export interface MediaResolveResponse {
  url: string;
  mime_type: string;
}