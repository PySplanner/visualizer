import { useSimulation, PlaybackSpeed } from "@/hooks/use-simulation"
import { PlayIcon, PauseIcon, SquareIcon, RewindIcon, 
  FastForwardIcon } from "lucide-react"
import { MenubarButton, MenubarSeparator } from "@/components/visualizer/menubar"
import { Slider } from "@/components/ui/slider"

interface SimulatorControllerProps {
  simulationActive: boolean,
  isPlaying: boolean,
  playbackSpeed: PlaybackSpeed,
  playbackPosition: number,
  setIsPlaying: (playing: boolean) => void
  setPlaybackPosition: (position: number) => void
  handlePlaybackSpeedChange: () => void
  addToPlaybackPosition: (value: number) => void
}

export default function SimulatorController({
  simulationActive, isPlaying, playbackSpeed, playbackPosition, setIsPlaying, 
  setPlaybackPosition, handlePlaybackSpeedChange, addToPlaybackPosition
} : SimulatorControllerProps) {
  return (
    <div 
      className={`relative min-w-0 items-center gap-2 border-t px-2 py-3 ${simulationActive ? 'flex' : 'hidden'}`}
    >
      <MenubarButton tooltip={isPlaying ? "Pause simulation" : "Play simulation"} onClick={() => setIsPlaying(!isPlaying)} variant={isPlaying ? "default" : "outline"}>
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </MenubarButton>
      <MenubarButton tooltip="Stop simulation" onClick={() => (setPlaybackPosition(0), setIsPlaying(false))} variant="outline">
        <SquareIcon />
      </MenubarButton>
      <MenubarButton tooltip={`Playback speed: ${playbackSpeed}x`} onClick={() => handlePlaybackSpeedChange()} variant="outline" className="text-xs">
        {playbackSpeed}x
      </MenubarButton>

      <MenubarSeparator />

      <MenubarButton tooltip="Rewind 2 seconds" onClick={() => addToPlaybackPosition(-2)} variant="outline">
        <RewindIcon />
      </MenubarButton>
      <Slider 
        value={[playbackPosition]}
        min={0} max={100} step={1}
        onValueChange={(value) => setPlaybackPosition(value[0])} 
        className="flex-1" 
      />
      <MenubarButton tooltip="Forward 2 seconds" onClick={() => addToPlaybackPosition(2)} variant="outline">
        <FastForwardIcon />
      </MenubarButton>
    </div>
  )
}