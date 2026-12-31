// Máy chủ Duet: mỗi mã mời là một phòng (Durable Object), tối đa 2 người.
// Chỉ giữ tên, đồng hồ và cài đặt giờ của phòng; việc đang làm chỉ chuyển tiếp, không ghi xuống đĩa.
import { DurableObject } from 'cloudflare:workers';

const CODE = /^[2-9A-HJ-NP-Z]{6}$/;
const HOUR = 36e5, KEEP = 24 * HOUR; // phòng trống quá 24 giờ thì xóa
const SEAT = 2 * 6e4;                // mất kết nối quá 2 phút thì người khác vào thay được
const EMOJI = ['👏', '💪', '❤️', '☕', '🎉', '😴'];
const MODES = ['focus', 'short', 'long', 'up'], STATUS = ['idle', 'run', 'pause'];
const WHY = ['', 'start', 'pause', 'mode', 'reset', 'finish', 'skip', 'time'];
const DAY = 864e5;

const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '';
const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const okTimer = (t, now) => t && MODES.includes(t.mode) && STATUS.includes(t.status) && num(t.dur, 0, DAY) && num(t.left, 0, 30 * DAY) &&
  num(t.at, 0, now + 6e4) && num(t.n, 0, 1e9) && num(t.cycle, 0, 1e6)
  ? { mode: t.mode, status: t.status, dur: t.dur, left: t.left, at: t.at, n: t.n, cycle: t.cycle } : null;
const okCfg = c => c && num(c.focus, 1, 600) && num(c.short, 1, 240) && num(c.long, 1, 240) && num(c.every, 1, 24)
  ? { focus: c.focus, short: c.short, long: c.long, every: c.every, autoBreak: !!c.autoBreak, autoFocus: !!c.autoFocus } : null;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), code = url.pathname.replace(/^\/phong\//, '');
    if (url.pathname === '/') return new Response('Mot Buoi Duet');
    if (!CODE.test(code)) return new Response('', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('', { status: 426 });
    return env.PHONG.get(env.PHONG.idFromName(code)).fetch(req);
  }
};

export class Phong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.room = await ctx.storage.get('room') || null; });
  }
  put() { return this.ctx.storage.put('room', this.room); }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role: -1 });
    return new Response(null, { status: 101, webSocket: client });
  }

  // Các kết nối đã vào phòng
  live(not) { return this.ctx.getWebSockets().filter(w => w !== not && w.readyState === 1).map(ws => ({ ws, a: ws.deserializeAttachment() })).filter(x => x.a?.role >= 0); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch { } }
  all(m, not) { for (const { ws } of this.live(not)) this.send(ws, m); }
  bye(ws, code) { this.send(ws, { t: 'err', code }); try { ws.close(4000, code); } catch { } }

  people(not) {
    const live = this.live(not);
    return this.room.seats.map((s, role) => {
      if (!s) return null;
      const a = live.find(x => x.a.role === role)?.a;
      return { name: s.name, on: !!a, away: !!a?.away, task: a?.task || '', seen: s.seen };
    });
  }
  tellPeople(not) { this.all({ t: 'people', people: this.people(not) }, not); }
  state(why = '', by = -1) { return { t: 'timer', rev: this.room.rev, timer: this.room.timer, cfg: this.room.cfg, why, by }; }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 2048) return this.bye(ws, 'sai');
    let m; try { m = JSON.parse(raw); } catch { return this.bye(ws, 'sai'); }
    if (!m || typeof m !== 'object') return this.bye(ws, 'sai');
    const now = Date.now(), a = ws.deserializeAttachment() || { role: -1 };
    if (m.t === 'ping') return this.send(ws, { t: 'pong', c: +m.c || 0, s: now });
    if (m.t === 'join') return a.role < 0 ? this.join(ws, m, now) : undefined;
    if (a.role < 0 || !this.room) return this.bye(ws, 'sai');

    if (m.t === 'timer') {
      const timer = okTimer(m.timer, now), cfg = okCfg(m.cfg);
      if (!timer || !cfg) return this.send(ws, this.state());
      // Hai máy cùng đổi một lúc: ai tới trước được giữ, máy kia nhận lại trạng thái chung
      if (m.rev !== this.room.rev) return this.send(ws, this.state());
      Object.assign(this.room, { timer, cfg, rev: this.room.rev + 1 });
      await this.put();
      return this.all(this.state(WHY.includes(m.why) ? m.why : '', a.role));
    }
    if (m.t === 'me') {
      ws.serializeAttachment({ ...a, task: text(m.task, 80), away: !!m.away });
      const name = text(m.name, 24), s = this.room.seats[a.role];
      if (name && s && name !== s.name) { s.name = name; await this.put(); }
      return this.tellPeople();
    }
    if (m.t === 'cheer') { // chỉ chuyển tiếp trong giờ nghỉ, tối đa 5 lần mỗi 5 giây
      if (!EMOJI.includes(m.e) || !['short', 'long'].includes(this.room.timer.mode)) return;
      const hits = (a.hits || []).filter(x => now - x < 5000); if (hits.length >= 5) return;
      ws.serializeAttachment({ ...a, hits: [...hits, now] });
      return this.all({ t: 'cheer', e: m.e }, ws);
    }
    if (m.t === 'leave') {
      this.room.seats[a.role] = null; ws.serializeAttachment({ role: -1 });
      if (this.room.seats.some(Boolean)) { await this.put(); this.tellPeople(ws); }
      else { this.room = null; await this.ctx.storage.deleteAll(); }
      try { ws.close(1000, 'leave'); } catch { }
    }
  }

  async join(ws, m, now) {
    const id = text(m.id, 40), name = text(m.name, 24) || 'Bạn';
    if (id.length < 12) return this.bye(ws, 'sai');
    if (m.make) {
      if (this.room) return this.bye(ws, 'trung');
      const timer = okTimer(m.timer, now), cfg = okCfg(m.cfg);
      if (!timer || !cfg) return this.bye(ws, 'sai');
      this.room = { rev: 1, timer, cfg, seats: [null, null] };
    }
    if (!this.room) return this.bye(ws, 'khongco');
    const live = this.live(ws), seats = this.room.seats;
    let role = seats.findIndex(s => s?.id === id);
    if (role < 0) role = seats.findIndex(s => !s);
    if (role < 0) role = seats.findIndex((s, i) => !live.some(x => x.a.role === i) && now - s.seen > SEAT);
    if (role < 0) return this.bye(ws, 'day');
    // Cùng một người nối lại: bỏ kết nối cũ
    for (const x of live) if (x.a.role === role) { x.ws.serializeAttachment({ role: -1 }); try { x.ws.close(4001, 'thay'); } catch { } }
    seats[role] = { id, name, seen: now };
    ws.serializeAttachment({ role, task: text(m.task, 80), away: !!m.away });
    await this.put(); await this.ctx.storage.deleteAlarm();
    this.send(ws, { ...this.state(), t: 'hello', role, now, people: this.people() });
    this.tellPeople();
  }

  async gone(ws) {
    const a = ws.deserializeAttachment(); ws.serializeAttachment({ role: -1 });
    if (!this.room || !(a?.role >= 0)) return;
    const s = this.room.seats[a.role]; if (s) s.seen = Date.now();
    await this.put(); this.tellPeople(ws);
    if (!this.live(ws).length) await this.ctx.storage.setAlarm(Date.now() + KEEP);
  }
  async webSocketClose(ws) { try { ws.close(); } catch { } await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async alarm() { if (!this.live().length) { this.room = null; await this.ctx.storage.deleteAll(); } }
}
