import { acapLlmFetchAvailableModels } from '../src/model/AcApLlmModelListing'
import {
  acapLlmResolveHttpTransport,
  acapLlmSetHttpTransport
} from '../src/model/httpTransport'
import { acapLlmCreateOpenAiCompatibleFetch } from '../src/model/openAiCompatibleFetch'

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: async () => body
  } as Response
}

describe('acapLlmSetHttpTransport', () => {
  afterEach(() => acapLlmSetHttpTransport(undefined))

  it('installs a transport and restores the browser default', () => {
    const injected = jest.fn() as unknown as typeof fetch
    acapLlmSetHttpTransport(injected)
    expect(acapLlmResolveHttpTransport()).toBe(injected)

    acapLlmSetHttpTransport(undefined)
    const fallback = acapLlmResolveHttpTransport()
    expect(fallback).not.toBe(injected)
    expect(typeof fallback).toBe('function')
  })

  it('is used by model discovery', async () => {
    const fetchMock = jest.fn(async () =>
      jsonResponse({ data: [{ id: 'm' }] })
    )
    acapLlmSetHttpTransport(fetchMock as unknown as typeof fetch)

    const models = await acapLlmFetchAvailableModels({
      protocol: 'openai-chat',
      baseUrl: 'https://x.example/v1',
      apiKey: 'k'
    })

    expect(models).toEqual([{ id: 'm' }])
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('keeps an explicitly passed fetch ahead of the transport', async () => {
    const injected = jest.fn()
    acapLlmSetHttpTransport(injected as unknown as typeof fetch)
    const explicit = jest.fn(async () => jsonResponse({ data: [{ id: 'x' }] }))

    const models = await acapLlmFetchAvailableModels(
      { protocol: 'openai-chat', baseUrl: 'https://x.example/v1', apiKey: 'k' },
      explicit as unknown as typeof fetch
    )

    expect(models).toEqual([{ id: 'x' }])
    expect(injected).not.toHaveBeenCalled()
  })

  it('is wrapped by the OpenAI-compatible role rewrite', async () => {
    const bodies: string[] = []
    acapLlmSetHttpTransport((async (_input, init) => {
      bodies.push(String(init?.body))
      return jsonResponse({})
    }) as typeof fetch)

    const wrapped = acapLlmCreateOpenAiCompatibleFetch()
    await wrapped('https://x.example/v1/chat/completions', {
      method: 'POST',
      body: JSON.stringify({ messages: [{ role: 'developer', content: 'x' }] })
    })

    expect(JSON.parse(bodies[0]).messages[0].role).toBe('system')
  })
})
