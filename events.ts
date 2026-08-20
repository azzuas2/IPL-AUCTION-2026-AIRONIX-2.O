// Server-Sent Events manager for real-time auction updates

type Listener = (data: string) => void;

class EventEmitter {
  private listeners: Map<string, Set<Listener>> = new Map();

  subscribe(channel: string, listener: Listener): () => void {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, new Set());
    }
    this.listeners.get(channel)!.add(listener);
    return () => {
      this.listeners.get(channel)?.delete(listener);
    };
  }

  emit(channel: string, data: unknown): void {
    const message = JSON.stringify(data);
    this.listeners.get(channel)?.forEach((listener) => listener(message));
  }
}

const globalForEvents = globalThis as typeof globalThis & {
  __auctionEvents?: EventEmitter;
};

export const auctionEvents =
  globalForEvents.__auctionEvents ?? new EventEmitter();

if (process.env.NODE_ENV !== "production") {
  globalForEvents.__auctionEvents = auctionEvents;
}
