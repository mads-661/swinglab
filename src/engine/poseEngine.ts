
import {
  FilesetResolver,
  PoseLandmarker
} from '@mediapipe/tasks-vision'

import type {
  BodyLandmark,
  PoseAnalysis,
  PoseFrame
} from '../types/pose'

const BASE = import.meta.env.BASE_URL

const SAMPLE_RATE = 20
const MAX_DURATION = 15

let runtimePromise:
  ReturnType<typeof FilesetResolver.forVisionTasks> | null = null

async function createModel() {
  if (!runtimePromise) {
    runtimePromise = FilesetResolver
      .forVisionTasks(`${BASE}wasm/`)
      .catch(error => {
        runtimePromise = null
        throw error
      })
  }

  const runtime = await runtimePromise

  return PoseLandmarker.createFromOptions(runtime, {
    baseOptions: {
      modelAssetPath: `${BASE}models/pose_landmarker_full.task`,
      delegate: 'CPU'
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    outputSegmentationMasks: false
  })
}

function copyLandmarks(
  landmarks: BodyLandmark[]
): BodyLandmark[] {
  return landmarks.map(point => ({
    x: point.x,
    y: point.y,
    z: point.z,
    visibility: point.visibility
  }))
}

function seekVideo(
  video: HTMLVideoElement,
  time: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (
      !video.seeking &&
      Math.abs(video.currentTime - time) < 0.001 &&
      video.readyState >= 2
    ) {
      resolve()
      return
    }

    function cleanup() {
      clearTimeout(timeout)
      video.removeEventListener('seeked', complete)
      video.removeEventListener('error', fail)
    }

    function complete() {
      cleanup()
      resolve()
    }

    function fail() {
      cleanup()
      reject(new Error('Unable to decode video frame.'))
    }

    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('Video seek timed out.'))
    }, 10000)

    video.addEventListener('seeked', complete)
    video.addEventListener('error', fail)

    try {
      video.currentTime = time
    } catch (error) {
      cleanup()
      reject(error)
    }
  })
}

export async function analyzeVideo(
  video: HTMLVideoElement,
  onProgress: (progress: number) => void
): Promise<PoseAnalysis> {
  const duration = video.duration

  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Video is not ready.')
  }

  if (video.readyState < 2) {
    throw new Error('Play the video briefly before analyzing.')
  }

  if (duration > MAX_DURATION) {
    throw new Error(
      'Please trim your video to 15 seconds or less.'
    )
  }

  video.pause()

  const model = await createModel()
  const frames: PoseFrame[] = []

  const totalFrames = Math.ceil(duration * SAMPLE_RATE)

  let detectedFrames = 0

  try {
    for (let i = 0; i < totalFrames; i++) {
      const time = i / SAMPLE_RATE

      await seekVideo(video, time)

      const result = model.detectForVideo(
        video,
        time * 1000
      )

      const landmarks = result.landmarks[0] ?? []
      const worldLandmarks = result.worldLandmarks[0] ?? []

      if (landmarks.length === 33) {
        detectedFrames++
      }

      frames.push({
        time,
        landmarks: copyLandmarks(landmarks),
        worldLandmarks: copyLandmarks(worldLandmarks)
      })

      onProgress(
        Math.round(((i + 1) / totalFrames) * 100)
      )

      // Allow the browser to update its interface.
      await new Promise<void>(resolve => {
        window.setTimeout(resolve, 0)
      })
    }

    if (detectedFrames === 0) {
      throw new Error(
        'No person detected. Make sure your body is clearly visible.'
      )
    }

    return {
      frames,
      sampleRate: SAMPLE_RATE,
      detectionRate: detectedFrames / totalFrames,
      duration
    }

  } finally {
    model.close()
    video.currentTime = 0
  }
}
