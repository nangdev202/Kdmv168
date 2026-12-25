/** Reads text with the device's own voice. Does nothing where speech isn't supported. */
export function speak(text: string, lang: string) {
  if (!('speechSynthesis' in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang === 'km' ? 'km-KH' : 'en-US'
  speechSynthesis.cancel()
  speechSynthesis.speak(utterance)
}
