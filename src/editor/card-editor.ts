import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { SlideshowCardConfig, TransitionType, OrderingMode, BorderStyle } from '../types.js';
import { HomeAssistant, LovelaceCardEditor } from '../types/ha-types.js';

@customElement('slideshow-card-editor')
export class SlideshowCardEditor extends LitElement implements LovelaceCardEditor {
  @state() public hass?: HomeAssistant;
  @state() private _config!: SlideshowCardConfig;
  @state() private _isValid = true;

  setConfig(config: SlideshowCardConfig): void {
    this._config = config;
  }

  get isValid(): boolean {
    return this._isValid;
  }

  private _valueChanged(ev: Event): void {
    const target = ev.target as HTMLInputElement | HTMLSelectElement;
    const name = target.getAttribute('name');
    if (!name) return;

    const value = target.type === 'checkbox'
      ? (target as HTMLInputElement).checked
      : target.type === 'number'
        ? Number(target.value)
        : target.value;

    this._updateConfig(name, value);
  }

  private _updateConfig(key: string, value: unknown): void {
    const newConfig = { ...this._config };

    if (key.startsWith('border_')) {
      const borderKey = key.replace('border_', '');
      newConfig.border = {
        ...newConfig.border,
        [borderKey]: value,
      } as SlideshowCardConfig['border'];
    } else {
      (newConfig as Record<string, unknown>)[key] = value;
    }

    this._validate(newConfig);
    this._config = newConfig;

    const event = new CustomEvent('config-changed', {
      detail: { config: this._config },
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(event);
  }

  private _validate(config: SlideshowCardConfig): void {
    this._isValid =
      config.media_folder.startsWith('/media/') &&
      (config.transition_duration || 500) >= 100 &&
      (config.transition_duration || 500) <= 5000 &&
      (config.display_duration || 5000) >= 1000 &&
      (config.display_duration || 5000) <= 60000;
  }

  protected render(): unknown {
    if (!this._config) {
      return html``;
    }

    return html`
      <div class="card-config">
        <div class="field">
          <label>Media Folder Path</label>
          <input
            type="text"
            name="media_folder"
            .value="${this._config.media_folder || ''}"
            @input="${this._valueChanged}"
            placeholder="/media/photos"
          />
          <small>Must start with /media/</small>
        </div>

        <div class="field">
          <label>Transition Effect</label>
          <select name="transition" @change="${this._valueChanged}">
            ${this._renderTransitionOptions()}
          </select>
        </div>

        <div class="field">
          <label>Transition Duration (ms)</label>
          <input
            type="number"
            name="transition_duration"
            .value="${this._config.transition_duration || 500}"
            @input="${this._valueChanged}"
            min="100"
            max="5000"
          />
          <small>100-5000ms</small>
        </div>

        <div class="field">
          <label>Display Duration (ms)</label>
          <input
            type="number"
            name="display_duration"
            .value="${this._config.display_duration || 5000}"
            @input="${this._valueChanged}"
            min="1000"
            max="60000"
          />
          <small>1000-60000ms</small>
        </div>

        <div class="field">
          <label>Photo Ordering</label>
          <select name="ordering" @change="${this._valueChanged}">
            ${this._renderOrderingOptions()}
          </select>
        </div>

        <div class="field">
          <label>
            <input
              type="checkbox"
              name="border_enabled"
              .checked="${this._config.border?.enabled || false}"
              @change="${this._valueChanged}"
            />
            Enable Border
          </label>
        </div>

        ${this._config.border?.enabled ? html`
          <div class="border-fields">
            <div class="field">
              <label>Border Color</label>
              <input
                type="color"
                name="border_color"
                .value="${this._config.border?.color || '#ffffff'}"
                @input="${this._valueChanged}"
              />
            </div>

            <div class="field">
              <label>Border Thickness (px)</label>
              <input
                type="number"
                name="border_thickness"
                .value="${this._config.border?.thickness || 2}"
                @input="${this._valueChanged}"
                min="1"
                max="20"
              />
            </div>

            <div class="field">
              <label>Border Style</label>
              <select name="border_style" @change="${this._valueChanged}">
                ${this._renderBorderStyleOptions()}
              </select>
            </div>
          </div>
        ` : ''}

        <div class="field">
          <label>Auto-Refresh Interval (seconds)</label>
          <input
            type="number"
            name="auto_refresh_interval"
            .value="${this._config.auto_refresh_interval || 30}"
            @input="${this._valueChanged}"
            min="0"
            max="300"
          />
          <small>0 to disable, 10-300 seconds</small>
        </div>
      </div>
    `;
  }

  private _renderTransitionOptions(): unknown {
    const transitions: TransitionType[] = [
      'fade', 'slide_up', 'slide_down', 'slide_left', 'slide_right',
      'zoom', 'flip', 'dissolve', 'wipe', 'cross-fade'
    ];

    return transitions.map(transition => html`
      <option
        value="${transition}"
        ?selected="${this._config.transition === transition}"
      >
        ${transition.replace('_', ' ').replace('-', ' ')}
      </option>
    `);
  }

  private _renderOrderingOptions(): unknown {
    const modes: OrderingMode[] = ['alphabetical', 'random', 'date_newest', 'date_oldest'];

    return modes.map(mode => html`
      <option
        value="${mode}"
        ?selected="${this._config.ordering === mode}"
      >
        ${mode.replace('_', ' ')}
      </option>
    `);
  }

  private _renderBorderStyleOptions(): unknown {
    const styles: BorderStyle[] = ['solid', 'dashed', 'dotted'];

    return styles.map(style => html`
      <option
        value="${style}"
        ?selected="${this._config.border?.style === style}"
      >
        ${style}
      </option>
    `);
  }

  static styles = css`
    .card-config {
      padding: 16px;
    }

    .field {
      margin-bottom: 16px;
    }

    label {
      display: block;
      margin-bottom: 4px;
      font-weight: 500;
      color: var(--primary-text-color);
    }

    input[type="text"],
    input[type="number"],
    input[type="color"],
    select {
      width: 100%;
      padding: 8px;
      border: 1px solid var(--divider-color);
      border-radius: 4px;
      font-size: 14px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
    }

    input[type="checkbox"] {
      margin-right: 8px;
    }

    small {
      display: block;
      margin-top: 4px;
      color: var(--secondary-text-color);
      font-size: 12px;
    }

    .border-fields {
      margin-left: 24px;
      padding-left: 16px;
      border-left: 2px solid var(--divider-color);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'slideshow-card-editor': SlideshowCardEditor;
  }
}

if (!window.customElements.get('slideshow-card-editor')) {
  window.customElements.define('slideshow-card-editor', SlideshowCardEditor);
}