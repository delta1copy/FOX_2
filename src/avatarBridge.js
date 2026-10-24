// Reactive Event Bridge between FOX AI Assistant and 3D Mochi-Puff Avatar
// Enables real-time visual reactions (thinking, speaking, idle, boop, happy, error)
// and bidirectional simulation commands and telemetry diagnostics.

class AvatarBridge {
  constructor() {
    this.currentState = 'idle';
    this.listeners = new Set();
    this.commandListeners = new Set();
    this.speechIntensity = 0;
    this.thoughtIntensity = 0;
    this.lastActionTime = Date.now();
    this.lastDiagnostics = null;

    if (typeof window !== 'undefined') {
      window.foxAvatarBridge = this;
    }
  }

  getState() {
    return this.currentState;
  }

  getSpeechIntensity() {
    return this.speechIntensity;
  }

  getThoughtIntensity() {
    return this.thoughtIntensity;
  }

  setAssistantState(state, payload) {
    this.currentState = state;
    this.lastActionTime = Date.now();

    if (state === 'thinking') {
      this.thoughtIntensity = 1.0;
      this.speechIntensity = 0.0;
    } else if (state === 'speaking') {
      this.thoughtIntensity = 0.0;
      this.speechIntensity = 1.0;
    } else if (state === 'idle') {
      this.thoughtIntensity = 0.0;
      this.speechIntensity = 0.0;
    }

    this.notify(state, payload);
  }

  triggerBoop() {
    this.notify('happy', { text: 'Booped!' });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    try {
      listener(this.currentState);
    } catch (e) {
      console.error(e);
    }
    return () => this.listeners.delete(listener);
  }

  notify(state, payload) {
    for (const listener of this.listeners) {
      try {
        listener(state, payload);
      } catch (err) {
        console.error('[AvatarBridge] listener error:', err);
      }
    }
  }

  onCommand(listener) {
    this.commandListeners.add(listener);
    return () => this.commandListeners.delete(listener);
  }

  dispatchSimulationCommand(command) {
    if (!command) return;
    for (const listener of this.commandListeners) {
      try {
        listener(command);
      } catch (err) {
        console.error('[AvatarBridge] command execution error:', err);
      }
    }
  }

  setDiagnostics(diag) {
    this.lastDiagnostics = diag;
  }

  getDiagnostics() {
    return this.lastDiagnostics;
  }

  update(dt) {
    if (this.currentState === 'speaking') {
      this.speechIntensity = 0.6 + 0.4 * Math.sin(Date.now() * 0.012);
    } else if (this.speechIntensity > 0) {
      this.speechIntensity = Math.max(0, this.speechIntensity - dt * 2.5);
    }

    if (this.currentState === 'thinking') {
      this.thoughtIntensity = 0.7 + 0.3 * Math.sin(Date.now() * 0.008);
    } else if (this.thoughtIntensity > 0) {
      this.thoughtIntensity = Math.max(0, this.thoughtIntensity - dt * 2.0);
    }
  }
}

export const avatarBridge = new AvatarBridge();
