
import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { PoseAnalysis } from '../types/pose'
import PoseOverlay from './PoseOverlay'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react'

interface VideoPlayerProps {
  file: File
  videoRef: RefObject<HTMLVideoElement | null>
  analysis: PoseAnalysis | null
}

export default function VideoPlayer({
  file,
  videoRef,
  analysis
}: VideoPlayerProps) {

  const [showSkeleton, setShowSkeleton] = useState(true)

  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [fps, setFps] = useState(60)
  const [error, setError] = useState('')
  const [snapshot, setSnapshot] = useState('')
  const [snapshotTime, setSnapshotTime] = useState(0)
  useEffect(() => {
  if (!analysis) return

  let animationId = 0

  function update() {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }

    animationId = requestAnimationFrame(update)
  }

  animationId = requestAnimationFrame(update)

  return () => cancelAnimationFrame(animationId)
}, [analysis, videoRef])

const activeFrame = analysis?.frames[
  Math.min(
    analysis.frames.length - 1,
    Math.max(
      0,
      Math.round(currentTime * analysis.sampleRate)
    )
  )
]

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const url = URL.createObjectURL(file)
    video.src = url

    return () => {
      video.pause()
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
    }
  }, [file, videoRef])

  function readMetadata() {
    const video = videoRef.current
    if (!video) return

    setDuration(video.duration)
    setWidth(video.videoWidth)
    setHeight(video.videoHeight)
    setCurrentTime(0)
    setError('')
    setSnapshot('')
    video.playbackRate = speed
  }

  function seek(time: number) {
    const video = videoRef.current

    if (!video || !Number.isFinite(video.duration)) return

    video.pause()
    video.currentTime = Math.max(
      0,
      Math.min(video.duration, time)
    )
  }

  function stepFrame(direction: number) {
    const video = videoRef.current
    if (!video) return

    seek(video.currentTime + direction / fps)
  }

  function changeSpeed(value: number) {
    setSpeed(value)

    if (videoRef.current) {
      videoRef.current.playbackRate = value
    }
  }

  function captureFrame() {
    const video = videoRef.current

    if (!video || video.readyState < 2 || video.seeking) return

    video.pause()

    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')
    if (!context) return

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    )

    setSnapshot(canvas.toDataURL('image/jpeg', 0.9))
    setSnapshotTime(video.currentTime)
  }

  const warnings = []

  if (duration > 15) {
    warnings.push(
      'Consider trimming the video to one swing for faster analysis.'
    )
  }

  if (width > 0 && height > 0 && Math.min(width, height) < 480) {
    warnings.push(
      'Low resolution may reduce body-tracking accuracy.'
    )
  }

  return (
    <div className="video-player">

      <div className="video-container">
        <video
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={readMetadata}
          onTimeUpdate={() => {
            setCurrentTime(videoRef.current?.currentTime ?? 0)
          }}
          onError={() => {
            setError(
              'This video could not be decoded. Try an H.264 MP4 file.'
            )
          }}
        /> 
        {showSkeleton && activeFrame && (
  <PoseOverlay
    frame={activeFrame}
    width={width}
    height={height}
  />
)}
      </div>

      {error && (
        <div className="video-warning">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <div className="video-metadata">
        <div>
          <small>RESOLUTION</small>
          <strong>
            {width && height ? `${width} × ${height}` : '—'}
          </strong>
        </div>

        <div>
          <small>DURATION</small>
          <strong>{duration.toFixed(2)}s</strong>
        </div>

        <div>
          <small>POSITION</small>
          <strong>{currentTime.toFixed(3)}s</strong>
        </div>
      </div>

      <input
        className="video-timeline"
        type="range"
        aria-label="Video position"
        min={0}
        max={duration || 0}
        step={0.001}
        value={currentTime}
        onChange={event => seek(Number(event.target.value))}
      />

      <div className="video-toolbar">
        {analysis && (
  <button
    className={showSkeleton ? 'toggle-active' : ''}
    aria-pressed={showSkeleton}
    onClick={() => setShowSkeleton(!showSkeleton)}
  >
    Skeleton {showSkeleton ? 'ON' : 'OFF'}
  </button>
)}

        <button
          title="Step backward"
          aria-label="Step backward"
          onClick={() => stepFrame(-1)}
        >
          <ChevronLeft size={19} />
        </button>

        <button
          title="Step forward"
          aria-label="Step forward"
          onClick={() => stepFrame(1)}
        >
          <ChevronRight size={19} />
        </button>

        <select
          aria-label="Playback speed"
          value={speed}
          onChange={event =>
            changeSpeed(Number(event.target.value))
          }
        >
          <option value={0.25}>0.25× speed</option>
          <option value={0.5}>0.5× speed</option>
          <option value={0.75}>0.75× speed</option>
          <option value={1}>1× speed</option>
          <option value={1.5}>1.5× speed</option>
        </select>

        <select
          aria-label="Assumed recording frame rate"
          value={fps}
          onChange={event =>
            setFps(Number(event.target.value))
          }
        >
          <option value={24}>24 FPS</option>
          <option value={30}>30 FPS</option>
          <option value={60}>60 FPS</option>
          <option value={120}>120 FPS</option>
          <option value={240}>240 FPS</option>
        </select>

        <button
          title="Capture frame"
          aria-label="Capture frame"
          onClick={captureFrame}
        >
          <Camera size={18} />
          Capture
        </button>

      </div>

      <small>
        Frame stepping is approximate. Select your recording's
        original frame rate.
      </small>

      {warnings.map(warning => (
        <div className="video-warning" key={warning}>
          <AlertTriangle size={17} />
          {warning}
        </div>
      ))}

      {snapshot && (
        <div className="snapshot">
          <h3>Extracted frame</h3>
          <p>Timestamp: {snapshotTime.toFixed(3)}s</p>
          <img src={snapshot} alt="Extracted golf swing frame" />
        </div>
      )}

    </div>
  )
}
