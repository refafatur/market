// Real-time communication using localStorage + BroadcastChannel
class RealtimeServer {
  constructor() {
    this.channel = null;
    this.subscribers = {
      cartUpdated: [],
      transactionCompleted: [],
      displayClear: [],
    };
    this.initializeCommunication();
  }

  initializeCommunication() {
    if (typeof window !== "undefined") {
      // Listen for storage changes (cross-tab communication)
      window.addEventListener("storage", this.handleStorageChange.bind(this));

      // Try to initialize BroadcastChannel (same tab/window communication)
      try {
        this.channel = new BroadcastChannel("market-realtime");
        this.channel.onmessage = (event) => {
          console.log(
            "[RealtimeServer] BroadcastChannel message received:",
            event.data,
          );
          this.processMessage(event.data);
        };
        console.log(
          "[RealtimeServer] BroadcastChannel initialized successfully",
        );
      } catch (e) {
        console.log(
          "[RealtimeServer] BroadcastChannel not available, using localStorage only",
        );
      }
    }
  }

  handleStorageChange(event) {
    if (event.key && event.key.startsWith("market-realtime-")) {
      try {
        console.log("[RealtimeServer] Storage change detected:", event.key);
        const data = JSON.parse(event.newValue);
        this.processMessage(data);
      } catch (e) {
        console.error("Error processing storage event:", e);
      }
    }
  }

  processMessage(message) {
    const { eventType, data } = message;
    console.log(`[RealtimeServer] Processing message: ${eventType}`, data);
    if (this.subscribers[eventType]) {
      this.subscribers[eventType].forEach((callback) => {
        try {
          callback(data);
        } catch (e) {
          console.error(`Error in subscriber callback for ${eventType}:`, e);
        }
      });
    }
  }

  subscribe(event, callback) {
    if (!this.subscribers[event]) {
      this.subscribers[event] = [];
    }
    this.subscribers[event].push(callback);
    console.log(
      `[RealtimeServer] Subscriber added for event: ${event}`,
      `Total subscribers: ${this.subscribers[event].length}`,
    );

    // Return unsubscribe function
    return () => {
      this.subscribers[event] = this.subscribers[event].filter(
        (cb) => cb !== callback,
      );
      console.log(`[RealtimeServer] Subscriber removed for event: ${event}`);
    };
  }

  emit(event, data) {
    console.log(`[RealtimeServer] Emitting event: ${event}`, data);
    const message = { eventType: event, data };

    // Try BroadcastChannel first
    if (this.channel) {
      try {
        this.channel.postMessage(message);
        console.log("[RealtimeServer] Message sent via BroadcastChannel");
      } catch (e) {
        console.error("Error sending via BroadcastChannel:", e);
      }
    }

    // Always also use localStorage for cross-tab compatibility
    this.emitViaLocalStorage(event, data);
  }

  emitViaLocalStorage(event, data) {
    if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      try {
        const key = `market-realtime-${event}`;
        const message = { eventType: event, data };
        localStorage.setItem(key, JSON.stringify(message));
        console.log(`[RealtimeServer] Emitted via localStorage: ${key}`);

        // Trigger local subscribers immediately on same tab/window
        if (this.subscribers[event]) {
          console.log(
            `[RealtimeServer] Triggering ${this.subscribers[event].length} local subscribers`,
          );
          this.subscribers[event].forEach((callback) => {
            try {
              callback(data);
            } catch (e) {
              console.error("Error in local subscriber callback:", e);
            }
          });
        }
      } catch (e) {
        console.error("Error with localStorage:", e);
      }
    }
  }

  // Cart events
  notifyCartUpdated(cartData) {
    console.log("[RealtimeServer] notifyCartUpdated called with:", cartData);
    this.emit("cartUpdated", cartData);
  }

  notifyTransactionCompleted(transactionData) {
    console.log(
      "[RealtimeServer] notifyTransactionCompleted called with:",
      transactionData,
    );
    this.emit("transactionCompleted", transactionData);
  }

  notifyDisplayClear() {
    console.log("[RealtimeServer] notifyDisplayClear called");
    this.emit("displayClear", null);
  }
}

// Singleton instance
const realtimeServer = new RealtimeServer();
console.log("[RealtimeServer] Singleton instance created");

export default realtimeServer;
