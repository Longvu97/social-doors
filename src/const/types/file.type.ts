interface FileProgress {
  fileName: string;
  loaded: number;
  total: number;
  percentage: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
}

export type ProgressMap = Record<string, FileProgress>;
