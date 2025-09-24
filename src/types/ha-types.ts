export interface LovelaceCardConfig {
  type: string;
  [key: string]: unknown;
}

export interface HomeAssistant {
  callWS<T>(msg: {
    type: string;
    [key: string]: unknown;
  }): Promise<T>;
  callApi<T>(
    method: string,
    path: string,
    parameters?: Record<string, unknown>
  ): Promise<T>;
  auth: {
    data: {
      access_token: string;
    };
  };
  connection: {
    haVersion: string;
  };
  themes: {
    darkMode: boolean;
  };
}

export interface GridOptions {
  columns?: number;
  min_columns?: number;
  rows?: number;
  min_rows?: number;
}

export interface LovelaceCard extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: LovelaceCardConfig): void;
  getCardSize?(): number;
  getGridOptions?(): GridOptions;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: LovelaceCardConfig): void;
}