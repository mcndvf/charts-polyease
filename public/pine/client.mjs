const timeoutMs = 5_000
export const fileBytes = 512 * 1024

export const localPineOrigin=()=>typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)
export function runInWorker(input, createWorker = () => new Worker(['resin-history','resin-observed'].includes(input.mode)?'/account/pine-resin-runner.js':localPineOrigin()?'/pine/runner.js':'/account/pine-mit-runner.js', { type: 'module' })) {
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
      finish({ parse, execution: 'unavailable', error: 'The isolated Pine Worker could not complete.' })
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
