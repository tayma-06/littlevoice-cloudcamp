import * as tf from '@tensorflow/tfjs-core'
import '@tensorflow/tfjs-backend-webgl'
import '@tensorflow/tfjs-backend-cpu'
import { load } from '@tensorflow-models/coco-ssd'

// The model and its weights are served by LittleVoice itself. Camera frames never leave the browser.
export async function openDetector() {
  if (!(await tf.setBackend('webgl').catch(() => false))) await tf.setBackend('cpu')
  await tf.ready()
  return load({ base: 'lite_mobilenet_v2', modelUrl: '/vision/model.json' })
}
export type Detector = Awaited<ReturnType<typeof openDetector>>
