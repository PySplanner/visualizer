import { useState } from "react";

export enum PlaybackSpeed {
  Slow = 0.5,
  Normal = 1,
  Medium = 1.5,
  Fast = 2,
}

export function useSimulation() {
  const [simulationActive, setSimulationActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(PlaybackSpeed.Normal);
  const [playbackPosition, setPlaybackPosition] = useState(0);

  const handlePlaybackSpeedChange = () => {
    switch (playbackSpeed) {
      case PlaybackSpeed.Slow:
        setPlaybackSpeed(PlaybackSpeed.Normal);
        break;
      case PlaybackSpeed.Normal:
        setPlaybackSpeed(PlaybackSpeed.Medium);
        break;
      case PlaybackSpeed.Medium:
        setPlaybackSpeed(PlaybackSpeed.Fast);
        break;
      case PlaybackSpeed.Fast:
        setPlaybackSpeed(PlaybackSpeed.Slow);
        break;
      default:
        setPlaybackSpeed(PlaybackSpeed.Normal);
    }
  };

  const addToPlaybackPosition = (value: number) => {
    setPlaybackPosition(Math.max(0, Math.min(100, playbackPosition + value)));
  }

  return {
    simulationActive,
    isPlaying,
    playbackSpeed,
    playbackPosition,
    setSimulationActive,
    setIsPlaying,
    setPlaybackSpeed,
    setPlaybackPosition,
    handlePlaybackSpeedChange,
    addToPlaybackPosition
  };
}