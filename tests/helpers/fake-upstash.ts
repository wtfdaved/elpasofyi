// A stand-in for Upstash's REST API, backed by a real local redis-server, so
// vote storage can be tested without touching the real database.
// Used by tests/votestore.test.ts; skipped when redis-server isn't installed.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { connect, type Socket } from 'node:net';

type Reply = string | number | null | Reply[] | Error;

export function hasRedis(): boolean {
  return spawnSync('redis-server', ['--version']).status === 0;
}

/** Minimal RESP client: one command at a time over one socket. */
class Resp {
  private buf = Buffer.alloc(0);
  private waiting: ((r: Reply) => void)[] = [];
  private sock: Socket;
  constructor(sock: Socket) {
    this.sock = sock;
    sock.on('data', (d) => {
      this.buf = Buffer.concat([this.buf, typeof d === 'string' ? Buffer.from(d) : d]);
      for (;;) {
        const parsed = this.parse(0);
        if (!parsed) break;
        this.buf = this.buf.subarray(parsed[1]);
        this.waiting.shift()?.(parsed[0]);
      }
    });
  }
  private parse(at: number): [Reply, number] | null {
    const end = this.buf.indexOf('\r\n', at);
    if (end < 0) return null;
    const type = String.fromCharCode(this.buf[at]);
    const line = this.buf.toString('utf8', at + 1, end);
    const next = end + 2;
    if (type === '+') return [line, next];
    if (type === '-') return [new Error(line), next];
    if (type === ':') return [Number(line), next];
    if (type === '$') {
      const len = Number(line);
      if (len < 0) return [null, next];
      if (this.buf.length < next + len + 2) return null;
      return [this.buf.toString('utf8', next, next + len), next + len + 2];
    }
    if (type === '*') {
      const n = Number(line);
      if (n < 0) return [null, next];
      const out: Reply[] = [];
      let pos = next;
      for (let i = 0; i < n; i++) {
        const p = this.parse(pos);
        if (!p) return null;
        out.push(p[0]);
        pos = p[1];
      }
      return [out, pos];
    }
    throw new Error('bad reply');
  }
  send(cmd: (string | number)[]): Promise<Reply> {
    const parts = cmd.map(String);
    let msg = `*${parts.length}\r\n`;
    for (const p of parts) msg += `$${Buffer.byteLength(p)}\r\n${p}\r\n`;
    return new Promise((res) => {
      this.waiting.push(res);
      this.sock.write(msg);
    });
  }
}

export type FakeUpstash = {
  url: string;
  token: string;
  redis: (cmd: (string | number)[]) => Promise<Reply>;
  /** Set to make a request fail. 'before' fails without running it; 'after' runs it, then loses the answer. */
  failWhen: ((cmds: (string | number)[][]) => 'before' | 'after' | false) | null;
  stop: () => Promise<void>;
};

export async function startFakeUpstash(): Promise<FakeUpstash> {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const proc: ChildProcess = spawn('redis-server', ['--port', String(port), '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
  let sock: Socket | undefined;
  for (let i = 0; i < 50 && !sock; i++) {
    await new Promise((r) => setTimeout(r, 100));
    sock = await new Promise<Socket | undefined>((res) => {
      const s = connect(port, '127.0.0.1');
      s.once('connect', () => res(s));
      s.once('error', () => res(undefined));
    });
  }
  if (!sock) throw new Error('redis-server did not start');
  const client = new Resp(sock);
  const token = 'test-token';

  const fake: FakeUpstash = {
    url: '',
    token,
    redis: (cmd) => client.send(cmd),
    failWhen: null,
    stop: async () => {
      sock!.destroy();
      proc.kill();
      await new Promise<void>((r) => server.close(() => r()));
    },
  };

  const server: Server = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', async () => {
      if (req.url !== '/pipeline' || req.headers.authorization !== `Bearer ${token}`) {
        res.writeHead(401).end();
        return;
      }
      const cmds = JSON.parse(body) as (string | number)[][];
      const fail = fake.failWhen?.(cmds) || false;
      if (fail === 'before') {
        res.writeHead(500).end();
        return;
      }
      const out = [];
      for (const c of cmds) {
        const r = await client.send(c);
        out.push(r instanceof Error ? { error: r.message } : { result: r });
      }
      if (fail === 'after') {
        res.writeHead(500).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  const addr = server.address();
  fake.url = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;
  return fake;
}
