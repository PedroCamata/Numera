import type { ComponentType } from 'react';

export interface GameModuleProps {
  onExitToHub: () => void;
  onActivePlayChange?: (isPlaying: boolean) => void;
}

export interface GameRecordsProps {
  onPlayGame: () => void;
}

export interface GameSummaryInfo {
  progressLabel: string;
  secondaryLabel?: string;
}

export interface GameDefinition {
  id: string;
  route: string;
  name: string;
  tagline: string;
  metaLabel: string;
  Component: ComponentType<GameModuleProps>;
  RecordsComponent: ComponentType<GameRecordsProps>;
  IconComponent: ComponentType<{ className?: string }>;
  getSummary: () => GameSummaryInfo;
}
