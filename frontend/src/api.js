export async function apiRequest(path, { body, ...options } = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }

  if (!data) {
    throw new Error('The server returned an invalid response.')
  }

  return data
}

export async function streamRequest(path, { body, onEvent, ...options } = {}) {
  const response = await fetch(path, {
    ...options,
    method: options.method || 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: JSON.stringify(body),
  })

  const contentType = response.headers.get('content-type') || ''
  if (!response.ok) {
    const data = contentType.includes('application/json')
      ? await response.json()
      : null
    const error = new Error(data?.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }

  if (!contentType.includes('text/event-stream') || !response.body) {
    throw new Error('The server did not start a response stream.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let completed = false

  function dispatchEvent(block) {
    let event = 'message'
    const dataLines = []

    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) {
        event = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).replace(/^ /, ''))
      }
    }

    if (dataLines.length === 0) return
    const data = JSON.parse(dataLines.join('\n'))

    if (event === 'error') {
      const error = new Error(data.message || 'The response stream failed.')
      error.status = data.status
      throw error
    }

    if (event === 'done') completed = true
    onEvent?.(event, data)
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      let boundary = buffer.indexOf('\n\n')
      while (boundary !== -1) {
        dispatchEvent(buffer.slice(0, boundary))
        buffer = buffer.slice(boundary + 2)
        boundary = buffer.indexOf('\n\n')
      }
    }

    buffer += decoder.decode()
    if (buffer.trim()) dispatchEvent(buffer)
  } finally {
    reader.releaseLock()
  }

  if (!completed) {
    throw new Error('The response stream ended before completion.')
  }
}
