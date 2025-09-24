import { LitElement, html, css, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { SlideshowCardConfig, Photo, TransitionType } from './types.js';
import { HomeAssistant, LovelaceCard, GridOptions } from './types/ha-types.js';
import { MediaAPIClient } from './utils/media-api.js';
import { orderPhotos } from './utils/ordering.js';
import { applyTransition } from './utils/transitions.js';
import { applyBlurredBackground } from './utils/blur-background.js';

@customElement('slideshow-card')
export class SlideshowCard extends LitElement implements LovelaceCard {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config!: SlideshowCardConfig;
  @state() private _photos: Photo[] = [];
  @state() private _currentIndex = 0;
  @state() private _isPlaying = true;
  @state() private _isLoading = true;
  @state() private _error: string | null = null;

  private _mediaClient?: MediaAPIClient;
  private _slideshowTimer?: number;
  private _autoRefreshTimer?: number;

  static getGridOptions(): GridOptions {
    return {
      columns: 4,
      min_columns: 3,
      rows: 3,
      min_rows: 2,
    };
  }

  setConfig(config: SlideshowCardConfig): void {
    const cardConfig = config as SlideshowCardConfig;

    if (!cardConfig || cardConfig.type !== 'custom:slideshow-card') {
      throw new Error('Invalid configuration');
    }
    if (!cardConfig.media_folder || !cardConfig.media_folder.startsWith('/media/')) {
      throw new Error('media_folder must start with /media/');
    }

    this._config = {
      transition: 'fade',
      transition_duration: 500,
      display_duration: 5000,
      ordering: 'alphabetical',
      auto_refresh_interval: 30,
      ...cardConfig,
    };
  }

  get config(): SlideshowCardConfig {
    return this._config;
  }

  get transition(): TransitionType {
    return this._config.transition || 'fade';
  }

  get transitionDuration(): number {
    return this._config.transition_duration || 500;
  }

  get displayDuration(): number {
    return this._config.display_duration || 5000;
  }

  get photos(): Photo[] {
    return this._photos;
  }

  get currentIndex(): number {
    return this._currentIndex;
  }

  set currentIndex(value: number) {
    this._currentIndex = value;
  }

  get isPlaying(): boolean {
    return this._isPlaying;
  }

  get progress(): number {
    if (this._photos.length <= 1) return 0;
    return this._currentIndex / (this._photos.length - 1);
  }

  get autoRefreshInterval(): number {
    return this._config?.auto_refresh_interval || 30;
  }

  get autoRefreshEnabled(): boolean {
    return this.autoRefreshInterval > 0;
  }

  get autoRefreshTimer(): number | undefined {
    return this._autoRefreshTimer;
  }

  protected firstUpdated(changedProps: PropertyValues): void {
    super.firstUpdated(changedProps);
    this._loadPhotos();
  }

  protected updated(changedProps: PropertyValues): void {
    super.updated(changedProps);

    if (changedProps.has('hass') && this.hass) {
      this._mediaClient = new MediaAPIClient(this.hass);
    }

    if (changedProps.has('_config')) {
      this._loadPhotos();
    }
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this._config) {
      this._startAutoRefresh();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopSlideshow();
    this._stopAutoRefresh();
  }

  private async _loadPhotos(): Promise<void> {
    if (!this._mediaClient || !this._config) return;

    this._isLoading = true;
    this._error = null;

    try {
      const photos = await this._mediaClient.getPhotos(this._config.media_folder);
      const ordered = orderPhotos(photos, this._config.ordering || 'alphabetical');
      this._photos = ordered;
      this._currentIndex = 0;

      if (this._photos.length > 0) {
        this._startSlideshow();
      }
    } catch (error) {
      this._error = error instanceof Error ? error.message : 'Failed to load photos';
    } finally {
      this._isLoading = false;
    }
  }

  private _startSlideshow(): void {
    this._stopSlideshow();
    this._isPlaying = true;

    this._slideshowTimer = window.setInterval(() => {
      if (this._isPlaying) {
        this.next();
      }
    }, this.displayDuration + this.transitionDuration);
  }

  private _stopSlideshow(): void {
    if (this._slideshowTimer) {
      clearInterval(this._slideshowTimer);
      this._slideshowTimer = undefined;
    }
  }

  private _startAutoRefresh(): void {
    if (!this.autoRefreshEnabled) return;

    this._autoRefreshTimer = window.setInterval(() => {
      this.refresh();
    }, this.autoRefreshInterval * 1000);
  }

  private _stopAutoRefresh(): void {
    if (this._autoRefreshTimer) {
      clearInterval(this._autoRefreshTimer);
      this._autoRefreshTimer = undefined;
    }
  }

  public play(): void {
    this._isPlaying = true;
    this._startSlideshow();
  }

  public pause(): void {
    this._isPlaying = false;
    this._stopSlideshow();
  }

  public next(): void {
    if (this._photos.length === 0) return;

    const nextIndex = (this._currentIndex + 1) % this._photos.length;
    this._transitionToPhoto(nextIndex);
  }

  public previous(): void {
    if (this._photos.length === 0) return;

    const prevIndex = this._currentIndex === 0 ? this._photos.length - 1 : this._currentIndex - 1;
    this._transitionToPhoto(prevIndex);
  }

  public async refresh(): Promise<void> {
    await this._loadPhotos();
  }

  private _transitionToPhoto(index: number): void {
    const photoElement = this.shadowRoot?.querySelector('.photo-container') as HTMLElement;
    if (photoElement) {
      applyTransition(photoElement, this.transition, this.transitionDuration);
    }

    setTimeout(() => {
      this._currentIndex = index;
    }, this.transitionDuration / 2);
  }

  private _renderPhoto(): unknown {
    if (this._photos.length === 0) {
      return html`<div class="message">No photos found</div>`;
    }

    const photo = this._photos[this._currentIndex];
    const borderStyle = this._config.border?.enabled
      ? `
        border: ${this._config.border.thickness || 2}px
        ${this._config.border.style || 'solid'}
        ${this._config.border.color || '#ffffff'};
      `
      : '';

    return html`
      <div class="photo-container" style="${borderStyle}">
        <img
          src="${photo.url}"
          alt="${photo.name}"
          @load="${() => this._onPhotoLoad(photo)}"
        />
      </div>
    `;
  }

  private _onPhotoLoad(photo: Photo): void {
    photo.loaded = true;
    const container = this.shadowRoot?.querySelector('.slideshow-container') as HTMLElement;
    if (container) {
      applyBlurredBackground(container, photo.url);
    }
  }

  private _renderControls(): unknown {
    return html`
      <div class="controls">
        <button @click="${this.previous}" title="Previous">
          <span>◀</span>
        </button>
        <button @click="${this._isPlaying ? this.pause : this.play}" title="${this._isPlaying ? 'Pause' : 'Play'}">
          <span>${this._isPlaying ? '⏸' : '▶'}</span>
        </button>
        <button @click="${this.next}" title="Next">
          <span>▶</span>
        </button>
        <button @click="${this.refresh}" title="Refresh">
          <span>↻</span>
        </button>
        <div class="progress">
          <div class="progress-bar" style="width: ${this.progress * 100}%"></div>
        </div>
      </div>
    `;
  }

  protected render(): unknown {
    if (this._isLoading) {
      return html`<div class="message">Loading photos...</div>`;
    }

    if (this._error) {
      return html`<div class="error">${this._error}</div>`;
    }

    return html`
      <div class="slideshow-container">
        ${this._renderPhoto()}
        ${this._renderControls()}
      </div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      background: var(--card-background-color, #fff);
      border-radius: var(--ha-card-border-radius, 12px);
      overflow: hidden;
    }

    .slideshow-container {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .photo-container {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .photo-container img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .controls {
      position: absolute;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      align-items: center;
      background: rgba(0, 0, 0, 0.5);
      padding: 8px 16px;
      border-radius: 24px;
    }

    .controls button {
      background: transparent;
      border: none;
      color: white;
      font-size: 18px;
      cursor: pointer;
      padding: 4px 8px;
      transition: opacity 0.2s;
    }

    .controls button:hover {
      opacity: 0.8;
    }

    .progress {
      width: 100px;
      height: 4px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 2px;
      overflow: hidden;
    }

    .progress-bar {
      height: 100%;
      background: white;
      transition: width 0.3s ease;
    }

    .message,
    .error {
      padding: 24px;
      text-align: center;
      color: var(--primary-text-color);
    }

    .error {
      color: var(--error-color, #f44336);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'slideshow-card': SlideshowCard;
  }
}

if (!window.customElements.get('slideshow-card')) {
  window.customElements.define('slideshow-card', SlideshowCard);
}