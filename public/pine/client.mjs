const timeoutMs = 5_000
export const fileBytes = 512 * 1024

export function runInWorker(input, createWorker = () => new Worker('/pine/runner.js', { type: 'module' })) {
  return new Promise(resolve => {
    let worker
    let channel
    let timer
    let parse = 'not confirmed'

    function finish(result) {
      clearTimeout(timer)
      worker?.terminate()
      channel?.port1.close()
      channel?.port2.close()
      resolve(result)
    }

    function unavailable() {
      finish({ parse, execution: 'unavailable', error: 'The isolated Pine Worker could not complete. Use the loopback Pine server.' })
    }

    try {
      worker = createWorker()
      channel = new MessageChannel()
      worker.onerror = unavailable
      channel.port1.onmessageerror = unavailable
      channel.port1.onmessage = ({ data }) => {
        if (data.type === 'parsed') parse = 'passed'
        if (data.type === 'result') finish(data.result)
      }
      timer = setTimeout(() => finish({
        parse, execution: 'timed out', error: 'The Worker was terminated at the five-second deadline.',
      }), timeoutMs)
      worker.postMessage(input, [channel.port2])
    } catch {
      unavailable()
    }
  })
}
