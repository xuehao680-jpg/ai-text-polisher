import type { PolishRequest, PolishResponse, ApiError } from '../types/api'
import { getSceneById } from '../config/scenes'

const MAX_RETRIES = 3
const RETRY_DELAYS = [1_000, 2_000, 4_000]

class ApiErrorImpl extends Error implements ApiError {
  type: ApiError['type']

  constructor(type: ApiError['type'], message: string) {
    super(message)
    this.name = 'ApiError'
    this.type = type
  }
}

function classifyError(err: unknown, retriesUsed: number): ApiError {
  if (err instanceof ApiErrorImpl) {
    return err
  }

  if (err instanceof DOMException && err.name === 'AbortError') {
    return { type: 'timeout', message: '响应超时，请稍后重试' }
  }

  if (err instanceof TypeError) {
    return { type: 'network', message: '网络连接异常，请检查网络后重试' }
  }

  if (retriesUsed >= MAX_RETRIES) {
    return { type: 'retry-exhausted', message: '润色服务暂时不可用，请稍后重试' }
  }

  return { type: 'api-error', message: '润色服务暂时不可用，请稍后重试' }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function polishText(
  request: PolishRequest,
  externalSignal?: AbortSignal,
): Promise<PolishResponse> {
  const scene = getSceneById(request.presetId)

  // --- Mock mode (no API key configured) ---
  if (!import.meta.env.VITE_DEEPSEEK_API_KEY) {
    const preview = scene.systemPrompt.slice(0, 20)
    await delay(600)
    return {
      polishedText: `【Mock 结果，场景: ${preview}】\n\n${request.sourceText}`,
      presetId: request.presetId,
    }
  }

  // --- Real API mode ---
  let lastError: unknown

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const timeoutController = new AbortController()
    const timeoutId = setTimeout(() => timeoutController.abort(), 30_000)

    // Combine external signal with timeout signal
    const combinedSignal = combineAbortSignals(
      timeoutController.signal,
      externalSignal ?? new AbortController().signal,
    )

    try {
      const response = await fetch('/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-v4-pro',
          messages: [
            { role: 'system', content: scene.systemPrompt },
            { role: 'user', content: request.sourceText },
          ],
          max_tokens: 4096,
        }),
        signal: combinedSignal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        // 4xx — do not retry
        if (response.status >= 400 && response.status < 500) {
          throw new ApiErrorImpl('api-error', '润色服务暂时不可用，请稍后重试')
        }
        // 5xx — retry
        throw new ApiErrorImpl('api-error', `Server error: ${response.status}`)
      }

      const data = await response.json()
      const polishedText: string = data.choices[0].message.content

      return {
        polishedText,
        presetId: request.presetId,
      }
    } catch (err) {
      clearTimeout(timeoutId)
      lastError = err

      // Don't retry 4xx or timeout
      if (err instanceof ApiErrorImpl && err.type === 'api-error') {
        throw err
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw { type: 'timeout', message: '响应超时，请稍后重试' }
      }

      // Retry on network errors and 5xx
      if (attempt < MAX_RETRIES) {
        await delay(RETRY_DELAYS[attempt])
      }
    }
  }

  throw classifyError(lastError, MAX_RETRIES)
}

function combineAbortSignals(...signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController()

  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort(signal.reason)
      return controller.signal
    }
    signal.addEventListener('abort', () => controller.abort(signal.reason), {
      once: true,
    })
  }

  return controller.signal
}
