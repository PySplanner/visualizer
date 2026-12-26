import { useState } from "react"
import { PlayIcon, PauseIcon, SquareIcon, RewindIcon, 
  FastForwardIcon } from "lucide-react"
import { MenubarButton, MenubarSeparator } from "@/components/visualizer/menubar"
import { Slider } from "@/components/ui/slider"

enum PaybackSpeed {
  Slow = 0.5,
  Normal = 1,
  Medium = 1.5,
  Fast = 2,
}

export default function SimulatorController() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(PaybackSpeed.Normal);
  const [playbackPosition, setPlaybackPosition] = useState(0);

  const handlePlaybackSpeedChange = () => {
    switch (playbackSpeed) {
      case PaybackSpeed.Slow:
        setPlaybackSpeed(PaybackSpeed.Normal);
        break;
      case PaybackSpeed.Normal:
        setPlaybackSpeed(PaybackSpeed.Medium);
        break;
      case PaybackSpeed.Medium:
        setPlaybackSpeed(PaybackSpeed.Fast);
        break;
      case PaybackSpeed.Fast:
        setPlaybackSpeed(PaybackSpeed.Slow);
        break;
      default:
        setPlaybackSpeed(PaybackSpeed.Normal);
    }
  };

  const addToPlaybackPosition = (value: number) => {
    setPlaybackPosition(Math.max(0, Math.min(100, playbackPosition + value)));
  }

  return (
    <div className="relative flex min-w-0 items-center gap-2 border-t px-2 py-3">
      <MenubarButton onClick={() => setIsPlaying(!isPlaying)}>
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </MenubarButton>
      <MenubarButton onClick={() => (setPlaybackPosition(0), setIsPlaying(false))}>
        <SquareIcon />
      </MenubarButton>
      <MenubarButton onClick={() => handlePlaybackSpeedChange()}>
        {playbackSpeed}x
      </MenubarButton>

      <MenubarSeparator />

      <MenubarButton onClick={() => addToPlaybackPosition(-2)}>
        <RewindIcon />
      </MenubarButton>
      <Slider 
        value={[playbackPosition]}
        min={0} max={100} step={1}
        onValueChange={(value) => setPlaybackPosition(value[0])} 
        className="flex-1" 
      />
      <MenubarButton onClick={() => addToPlaybackPosition(2)}>
        <FastForwardIcon />
      </MenubarButton>

    </div>
  )
}