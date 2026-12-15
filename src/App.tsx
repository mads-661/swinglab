
import { useMemo, useRef, useState } from 'react'
import {
  Activity,
  UploadCloud,
  Video,
  Target,
  Timer,
  RotateCcw,
  TrendingUp,
  ShieldCheck,
  Crosshair,
  LayoutDashboard,
  Settings,
  History
} from 'lucide-react'
import './App.css'
import VideoPlayer from './components/VideoPlayer'
import { analyzeVideo } from './engine/poseEngine'
import type { PoseAnalysis } from './types/pose'
import { buildReport } from './engine/report'
import type { Handedness } from './engine/posture'
import BiomechanicsCharts from './components/BiomechanicsCharts'
function App() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [angle, setAngle] = useState('face-on')
  const [hand, setHand] =
    useState<Handedness>('right')
  const videoRef = useRef<HTMLVideoElement>(null)

const [analysis, setAnalysis] =
  useState<PoseAnalysis | null>(null)

const [analyzing, setAnalyzing] = useState(false)
const [progress, setProgress] = useState(0)
const [analysisError, setAnalysisError] = useState('')
const [aspectRatio, setAspectRatio] = useState(1)

const report = useMemo(() => {
  if (!analysis) return null

  return buildReport(
    analysis,
    hand,
    aspectRatio
  )
}, [analysis, hand, aspectRatio])

  
const metrics = [
  {
    name: 'Swing tempo',
    unit: 'Backswing / downswing',
    description: 'Requires phase detection',
    icon: Timer
  },
  {
    name: 'Shoulder rotation',
    unit: 'Maximum absolute turn',
    description: 'Relative to initial position',
    icon: RotateCcw
  },
  {
    name: 'Hip rotation',
    unit: 'Maximum absolute turn',
    description: 'Relative to initial position',
    icon: Activity
  },
  {
    name: 'Hip–shoulder separation',
    unit: 'Maximum separation change',
    description: 'Estimated X-factor change',
    icon: RotateCcw
  },
  {
    name: 'Spine angle',
    unit: 'Initial torso inclination',
    description: 'Relative to camera vertical',
    icon: TrendingUp
  },
  {
    name: 'Head displacement',
    unit: 'Maximum normalized movement',
    description: 'Percentage of initial torso length',
    icon: Crosshair
  },
  {
    name: 'Lead arm angle',
    unit: 'Minimum elbow angle',
    description: 'Across the recording',
    icon: Target
  },
  {
    name: 'Lead knee flexion',
    unit: 'Maximum flexion',
    description: 'Across the recording',
    icon: Activity
  },
  {
    name: 'Trail knee flexion',
    unit: 'Maximum flexion',
    description: 'Across the recording',
    icon: Activity
  },
  {
    name: 'Peak hip speed',
    unit: 'Angular speed',
    description: 'Smoothed estimate',
    icon: TrendingUp
  },
  {
    name: 'Peak shoulder speed',
    unit: 'Angular speed',
    description: 'Smoothed estimate',
    icon: TrendingUp
  }
]


  const phases = [
    'Address',
    'Takeaway',
    'Backswing',
    'Top',
    'Downswing',
    'Impact',
    'Follow-through',
    'Finish'
  ]

  function selectFile(selected?: File) {
  if (analyzing) return

  if (selected && selected.type.startsWith('video/')) {
    setFile(selected)
    setAnalysis(null)
    setProgress(0)
    setAnalysisError('')
  }

}

async function handleAnalyze() {

  const video = videoRef.current

  if (!video || analyzing) return

  if (!video.videoWidth || !video.videoHeight) {
    setAnalysisError('Video is not ready.')
    return
  }

  setAnalyzing(true)
  setProgress(0)
  setAnalysis(null)
  setAnalysisError('')

  setAspectRatio(
    video.videoWidth / video.videoHeight
  )

  try {

    const result = await analyzeVideo(
      video,
      setProgress
    )

    setAnalysis(result)

    console.log('Pose analysis:', result)

  } catch (error) {

    setAnalysisError(
      error instanceof Error
        ? error.message
        : 'Analysis failed.'
    )

  } finally {

    setAnalyzing(false)
  }
}

function seekToTime(time: number) {

  const video = videoRef.current

  if (!video || analyzing) return

  video.pause()

  video.currentTime = Math.max(
    0,
    Math.min(video.duration, time)
  )
}
  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <Activity size={30} />
          <span>SWINGLAB<span className="accent">.</span></span>
        </div>

        <div className="brand-subtitle">
          PERFORMANCE STUDIO
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          <button className="nav-item active">
            <LayoutDashboard size={19} />
            Swing analysis
          </button>

          <button className="nav-item" disabled>
            <History size={19} />
            Swing history
          </button>

          <button className="nav-item" disabled>
            <TrendingUp size={19} />
            Progress
          </button>

          <button className="nav-item" disabled>
            <Settings size={19} />
            Settings
          </button>
        </nav>

        <div className="privacy">
          <ShieldCheck size={20} />
          <div>
            <strong>Private by design</strong>
            <p>Videos stay on your device.</p>
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="page-header">
          <div>
            <div className="eyebrow">PERFORMANCE / ANALYSIS</div>
            <h1>Swing analysis</h1>
            <p>Understand your mechanics. Refine your movement.</p>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            Studio ready
          </div>
        </header>

        <div className="workspace">

          <section className="panel video-panel">
            <div className="panel-heading">
              <div>
                <h2>Swing footage</h2>
                <p>Import a recording to begin.</p>
              </div>
              <Video size={22} />
            </div>

            <div
              className="upload-area"
              onDragOver={event => event.preventDefault()}
              onDrop={event => {
                event.preventDefault()
                selectFile(event.dataTransfer.files[0])
              }}
            >
              <UploadCloud size={48} />

              <h3>{file ? file.name : 'Upload your swing'}</h3>

              <p>
                {file
                  ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
                  : 'Drag and drop a video or browse your files'}
              </p>

              <input
                ref={fileInput}
                type="file"
                accept="video/*"
                hidden
                onChange={event =>
                  selectFile(event.target.files?.[0])
                }
              />

              <button
                className="primary-button"
                onClick={() => fileInput.current?.click()}
              >
                {file ? 'Replace video' : 'Select video'}
              </button>

                            <small>MP4, MOV or WebM</small>
            </div>

            {file && (
              <VideoPlayer
                key={`${file.name}-${file.size}-${file.lastModified}`}
                file={file}
                videoRef={videoRef}
                analysis={analysis}
                />
            )}

          </section>
          <section className="panel configuration-panel">
            <h2>Analysis settings</h2>
            <p>Configure your recording.</p>

            <label>Camera angle</label>

            <div className="option-group">
              <button
                className={angle === 'face-on' ? 'selected' : ''}
                onClick={() => setAngle('face-on')}
              >
                Face-on
              </button>

              <button
                className={angle === 'down-the-line' ? 'selected' : ''}
                onClick={() => setAngle('down-the-line')}
              >
                Down the line
              </button>
            </div>

            <label>Handedness</label>

            <div className="option-group">
              <button
                className={hand === 'right' ? 'selected' : ''}
                onClick={() => setHand('right')}
              >
                Right
              </button>

              <button
                className={hand === 'left' ? 'selected' : ''}
                onClick={() => setHand('left')}
              >
                Left
              </button>
            </div>

            <div className="recording-tip">
              <strong>Recording guidance</strong>
              <p>
                Keep your entire body and club in frame.
                Use a stationary camera and good lighting.
              </p>
              <p>60 FPS or higher is recommended.</p>
            </div>

            
<button
  className="primary-button full"
  disabled={!file || analyzing}
  onClick={handleAnalyze}
>
  <Activity size={18} />

  {analyzing
    ? `Analyzing... ${progress}%`
    : 'Analyze swing'}
</button>

{analyzing && (
  <div className="analysis-progress">
    <div
      style={{ width: `${progress}%` }}
    />
  </div>
)}

{analysisError && (
  <div className="video-warning">
    {analysisError}
  </div>
)}

{analysis && (
  <div className="analysis-summary">
    <strong>Pose analysis complete</strong>

    <p>
      {analysis.frames.length} frames processed
    </p>

    <p>
      {(analysis.detectionRate * 100).toFixed(1)}%
      pose detection rate
    </p>

    <p>
      Sampling rate: {analysis.sampleRate} FPS
    </p>
  </div>
)}

<small>
  AI processing runs locally on your device.
</small>

          </section>

        </div>

        <section className="section">
          <div className="section-heading">
            <h2>Biomechanical metrics</h2>
            <span>{metrics.length} metrics</span>
          </div>

          <div className="metrics-grid">
            {metrics.map(metric => (
              <div className="panel metric-card" key={metric.name}>
                <div className="metric-heading">
                  <span>{metric.name}</span>
                  <metric.icon size={19} />
                </div>

                <div className="metric-value">
                  {report?.values[metric.name] ?? '—'}
                </div>
                <div className="metric-unit">{metric.unit}</div>
                <div className="metric-footer">
                  {!report
                    ? 'Awaiting analysis'
                    : metric.name === 'Swing tempo'
                      ? 'Coming in Phase 6'
                      : report.values[metric.name] === '—'
                        ? 'Insufficient tracking data'
                        : metric.description}
                  </div>
              </div>
            ))}
          </div>
        </section>
{report && (
  <BiomechanicsCharts
    report={report}
    onSeek={seekToTime}
  />
)}
        <section className="panel phase-panel">
          <div className="section-heading">
            <h2>Swing sequence</h2>
            <span>8 phases</span>
          </div>

          <div className="phase-grid">
            {phases.map((phase, index) => (
              <div className="phase-item" key={phase}>
                <div className="phase-number">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <div>{phase}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel coaching-panel">
          <div className="panel-heading">
            <div>
              <h2>Coaching insights</h2>
              <p>Personalized recommendations and corrective drills.</p>
            </div>
            <Target size={24} />
          </div>

          <div className="empty-state">
            <Activity size={32} />
            <h3>No analysis yet</h3>
            <p>Your coaching report will appear here.</p>
          </div>
        </section>

        <footer>
          SWINGLAB / BIOMECHANICAL PERFORMANCE ANALYSIS
        </footer>

      </main>
    </div>
  )
}

export default App
