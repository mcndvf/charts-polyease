"""Exercise actual Nginx ingress configuration on a private loopback listener.

Uses a trivial mock HTTP upstream, not a public service or a provider API.
Each case uses fresh Nginx rate zones. The overload tests verify that the
limiter remains effective and rejected requests do not reach the upstream.
"""
import concurrent.futures
import contextlib
import http.client
import http.server
import json
import pathlib
import socket
import subprocess
import tempfile
import threading
import time

ROOT = pathlib.Path(__file__).resolve().parents[2]
CONF = ROOT / 'services/mcp/deploy'


class Mock(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        status = 202 if body['method'] == 'notifications/initialized' else 200
        result = b'' if status == 202 else b'{"jsonrpc":"2.0","id":1,"result":{}}'
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(result)))
        self.end_headers()
        self.wfile.write(result)

    def log_message(self, *_):
        pass


@contextlib.contextmanager
def nginx_instance():
    with tempfile.TemporaryDirectory(prefix='mcp-ingress-') as tmp:
        p = pathlib.Path(tmp)
        mock = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Mock)
        mock.request_queue_size = 128
        mock_thread = threading.Thread(target=mock.serve_forever, daemon=True)
        mock_thread.start()
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0))
            port = s.getsockname()[1]
        location = (CONF / 'nginx-location.conf').read_text().replace(
            '127.0.0.1:8804', '127.0.0.1:' + str(mock.server_port)
        ).replace('/var/log/nginx/charts-public-mcp.log', str(p / 'access.log'))
        (p / 'http.conf').write_text((CONF / 'nginx-http.conf').read_text())
        (p / 'location.conf').write_text(location)
        (p / 'nginx.conf').write_text(
            'worker_processes 1; pid ' + str(p / 'nginx.pid') + '; '
            'error_log ' + str(p / 'error.log') + ' error; '
            'events { worker_connections 256; } http { access_log off; '
            'client_body_temp_path ' + str(p / 'body') + '; '
            'proxy_temp_path ' + str(p / 'proxy') + '; '
            'include ' + str(p / 'http.conf') + '; '
            'server { listen 127.0.0.1:' + str(port) + '; server_name localhost; '
            'include ' + str(p / 'location.conf') + '; } }'
        )
        nginx = ['nginx', '-p', tmp + '/', '-c', str(p / 'nginx.conf')]
        proc = subprocess.Popen(nginx + ['-g', 'daemon off;'], stdout=subprocess.DEVNULL,
                                stderr=subprocess.PIPE)
        try:
            for _ in range(100):
                try:
                    with socket.create_connection(('127.0.0.1', port), timeout=.1):
                        break
                except OSError:
                    if proc.poll() is not None:
                        raise RuntimeError(proc.stderr.read().decode())
                    time.sleep(.03)
            else:
                raise RuntimeError('nginx failed to listen')
            yield port, p / 'access.log'
        finally:
            proc.terminate()
            proc.wait(timeout=10)
            mock.shutdown()
            mock.server_close()


def post(port, method='initialize', source='127.0.0.1'):
    conn = http.client.HTTPConnection('127.0.0.1', port, timeout=15,
                                     source_address=(source, 0))
    data = {'jsonrpc': '2.0', 'method': method}
    if method != 'notifications/initialized':
        data['id'] = 1
    start = time.monotonic()
    try:
        conn.request('POST', '/mcp', json.dumps(data), {'Content-Type': 'application/json'})
        res = conn.getresponse()
        return res.status, res.getheader('Retry-After'), res.read(), time.monotonic() - start
    finally:
        conn.close()


def check_rejections(results, log):
    rejected = [r for r in results if r[0] == 429]
    assert rejected, 'overload must still be limited'
    for status, retry, body, _ in rejected:
        assert retry == '5' and json.loads(body)['error']['code'] == -32000
    rows = [line.split() for line in log.read_text().splitlines()]
    assert sum(r[2] == '429' and r[5] == 'REJECTED' and r[6] == '-' for r in rows) == len(rejected)
    assert all(r[5] in ('PASSED', 'DELAYED') and r[6] == r[2] for r in rows if r[2] != '429')
    return len(rejected)


if __name__ == '__main__':
    with nginx_instance() as (port, log):
        def startup(_):
            return [post(port, m) for m in ('initialize', 'notifications/initialized', 'tools/list', 'ping')]
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            results = [r for batch in pool.map(startup, range(8)) for r in batch]
        assert all(r[0] in (200, 202) for r in results), results
        assert len(results) == 32
        print('8 concurrent startups: 32/32 accepted; max %.2fs' % max(r[3] for r in results))
    with nginx_instance() as (port, log):
        with concurrent.futures.ThreadPoolExecutor(max_workers=48) as pool:
            results = list(pool.map(lambda _: post(port), range(48)))
        print('single-IP overload: %d/48 rejected with Retry-After and edge attribution' % check_rejections(results, log))
    with nginx_instance() as (port, log):
        with concurrent.futures.ThreadPoolExecutor(max_workers=60) as pool:
            results = list(pool.map(lambda i: post(port, source='127.0.0.' + str(2+i)), range(60)))
        print('aggregate overload: %d/60 rejected with Retry-After and edge attribution' % check_rejections(results, log))
