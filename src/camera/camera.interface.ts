export interface StreamResponse {
  hlsPath: string;
}

export type StreamHealthResponse = {
  status: StreamStatus;
  ready: boolean;
};

export type StreamStatus = 'available' | 'unavailable' | 'unknown';
