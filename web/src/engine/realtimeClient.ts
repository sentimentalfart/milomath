import { getWebSocketUrl } from './apiClient';

export type WsConnectionStatus = 'offline' | 'connecting' | 'connected';

export type RealtimeListener = (event: { type: string; [key: string]: unknown }) => void;

export class MiloRealtimeClient {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private listeners = new Set<RealtimeListener>();
  private statusListeners = new Set<(s: WsConnectionStatus) => void>();
  private status: WsConnectionStatus = 'offline';
  private reconnectTimer: number | null = null;
  private disposed = false;

  getStatus(): WsConnectionStatus {
    return this.status;
  }

  private setStatus(next: WsConnectionStatus) {
    this.status = next;
    for (const cb of this.statusListeners) {
      cb(next);
    }
  }

  subscribe(fn: RealtimeListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeStatus(fn: (s: WsConnectionStatus) => void): () => void {
    this.statusListeners.add(fn);
    fn(this.status);
    return () => this.statusListeners.delete(fn);
  }

  connect(token: string | null) {
    this.disposed = false;
    if (!token) {
      this.disconnect();
      return;
    }
    if (this.token === token && this.ws && this.ws.readyState <= 1) {
      return;
    }
    this.token = token;
    this.openSocket();
  }

  private openSocket() {
    if (this.disposed || !this.token) return;
    const url = getWebSocketUrl();
    if (!url || typeof WebSocket === 'undefined') {
      this.setStatus('offline');
      return;
    }

    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }

    this.setStatus('connecting');
    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        if (this.ws !== ws || !this.token) return;
        ws.send(JSON.stringify({ type: 'auth', token: this.token }));
      };

      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(String(ev.data)) as { type: string; [key: string]: unknown };
          if (data.type === 'hello') {
            this.setStatus('connected');
          }
          for (const listener of this.listeners) {
            listener(data);
          }
        } catch {
          // ignore malformed event
        }
      };

      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        this.setStatus('offline');
        if (!this.disposed && this.token) {
          this.scheduleReconnect();
        }
      };

      ws.onerror = () => {
        // close event follows
      };
    } catch {
      this.setStatus('offline');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer !== null || typeof window === 'undefined') return;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.openSocket();
    }, 3500);
  }

  send(payload: Record<string, unknown>): boolean {
    if (this.status === 'connected' && this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  disconnect() {
    this.disposed = true;
    this.token = null;
    if (this.reconnectTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.setStatus('offline');
  }
}
