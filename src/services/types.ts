export interface ToggleConfig {
  label: string;
  legend: {
    color: string;
    shape: string;
  };
  tooltip?: {
    title: string;
    content: string;
  };
}

export interface VisualisationConfig {
  pixelLayers: ToggleConfig[];
  heatmapLayers: ToggleConfig[];
  pointLayers: ToggleConfig[];
}
