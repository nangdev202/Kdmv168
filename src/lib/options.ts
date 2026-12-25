export interface SpinOptions {
  direction: 'cw' | 'ccw'
  textSize: 'small' | 'medium' | 'large'
  buttonText: string
  popup: boolean
  /** Seconds before the result popup closes by itself; 0 keeps it open. */
  autoClose: number
  /** Shows “?” on the slices instead of the entries. */
  mysteryWheel: boolean
  /** Keeps the winner hidden until it is revealed. */
  mysteryResult: boolean
  readAloud: boolean
}

export const DEFAULT_OPTIONS: SpinOptions = { direction: 'cw', textSize: 'medium', buttonText: '', popup: true, autoClose: 0, mysteryWheel: false, mysteryResult: false, readAloud: false }

export const TEXT_SCALE = { small: 0.75, medium: 1, large: 1.3 }
