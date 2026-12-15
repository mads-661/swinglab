export interface BodyLandmark {
  x: number
  y: number
  z: number
  visibility: number
}

export interface PoseFrame {
  time: number
  landmarks: BodyLandmark[]
  worldLandmarks: BodyLandmark[]
}

export interface PoseAnalysis {
  frames: PoseFrame[]
  sampleRate: number
  detectionRate: number
  duration: number
}