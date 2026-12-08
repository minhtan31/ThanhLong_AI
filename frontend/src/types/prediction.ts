export type DragonFruitClassName = "defective" | "fresh" | "immature";

export interface PredictionSummary {
  total: number;
  defective: number;
  fresh: number;
  immature: number;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DetectionItem {
  class_id: number;
  class_name: DragonFruitClassName;
  label_vi: string;
  confidence: number;
  confidence_percent: number;
  bbox: BoundingBox;
  emoji: string;
  message: string;
}

export interface PredictionResponse {
  success: boolean;
  message: string;
  summary: PredictionSummary;
  detections: DetectionItem[];
  image_url: string;
  uploaded_image: string;
  result_image: string;
}

export interface DetectionHistoryItem {
  id: string;
  createdAt: string;
  fileName: string;
  fileSize: number;
  source?: "camera";
  result: Pick<PredictionResponse, "summary" | "detections" | "image_url"> &
    Partial<Pick<PredictionResponse, "uploaded_image">>;
}

export interface FramePredictionResponse {
  success: boolean;
  summary: PredictionSummary;
  detections: DetectionItem[];
  frame_base64: string;
  timestamp: number;
}
