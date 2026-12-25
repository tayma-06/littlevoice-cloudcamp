// Response limits and deadlines apply to the full response, including its body.
export async function providerJson(url, init, { fetchImpl = globalThis.fetch, timeout = 8000, maxBytes = 65536 } = {}) {
  const response = await fetchImpl(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(timeout) })
  if (!response.ok) throw new Error('Provider unavailable')
  if (!response.body) throw new Error('Provider response missing')
  const reader = response.body.getReader()
  const chunks = []
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) throw new Error('Provider response too large')
      chunks.push(value)
    }
  } finally { await reader.cancel().catch(() => {}) }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export async function geminiJson({ model, key, system, parts, schema, maxTokens = 512 }, options) {
  if (!key || !/^[a-zA-Z0-9._:-]+$/.test(model || '')) throw new Error('Provider not configured')
  const result = await providerJson('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts }],
      generationConfig: { temperature: 0, maxOutputTokens: maxTokens,
        responseMimeType: 'application/json', responseJsonSchema: schema },
    }),
  }, options)
  const candidate = result.candidates?.[0]
  if (candidate?.finishReason !== 'STOP') throw new Error('Provider output incomplete')
  const content = candidate.content?.parts?.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('')
  if (!content) throw new Error('Provider output missing')
  return content
}

export async function grokJson({ model, key, system, user, maxTokens = 512 }, options) {
  if (!key || !/^[a-zA-Z0-9._-]+$/.test(model || '')) throw new Error('Provider not configured')
  const result = await providerJson('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
    }),
  }, options)
  const content = result.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new Error('Provider output missing')
  return content
}
