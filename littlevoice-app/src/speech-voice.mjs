export function selectSpeechVoice(voices, language, desiredLocale, preference) {
  const tag = value => value.toLowerCase().replaceAll('_', '-')
  const matches = voices.filter(voice => tag(voice.lang).split('-')[0] === language)
  return matches.find(voice => voice.voiceURI === preference) ||
    matches.find(voice => voice.localService && tag(voice.lang) === desiredLocale) ||
    matches.find(voice => tag(voice.lang) === desiredLocale) ||
    matches.find(voice => voice.localService) ||
    matches[0]
}
