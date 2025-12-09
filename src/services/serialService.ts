import type { SerialOptions, ReflowData, SerialDataCallback, ProfilesCallback, ActiveProfileCallback, RawLogCallback } from '../types/serial';

class SerialService {
  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private isReading = false;
  private dataCallback: SerialDataCallback | null = null;
  private profilesCallback: ProfilesCallback | null = null;
  private activeProfileCallback: ActiveProfileCallback | null = null;
  private rawLogCallback: RawLogCallback | null = null;

  async requestPort(): Promise<SerialPort> {
    if (!navigator.serial) {
      throw new Error('Web Serial API is not supported in this browser');
    }

    const port = await navigator.serial.requestPort();
    return port;
  }

  async connect(port: SerialPort, options: SerialOptions): Promise<void> {
    try {
      await port.open(options);
      this.port = port;

      if (port.readable) {
        this.reader = port.readable.getReader();
        this.startReading();
      }

      if (port.writable) {
        this.writer = port.writable.getWriter();
      }
    } catch (error) {
      throw new Error(`Failed to connect to serial port: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    this.isReading = false;

    if (this.reader) {
      await this.reader.cancel();
      this.reader.releaseLock();
      this.reader = null;
    }

    if (this.writer) {
      this.writer.releaseLock();
      this.writer = null;
    }

    if (this.port) {
      await this.port.close();
      this.port = null;
    }
  }

  private async startReading(): Promise<void> {
    if (!this.reader) return;

    this.isReading = true;
    let buffer = '';

    try {
      while (this.isReading && this.reader) {
        const { value, done } = await this.reader.read();

        if (done) break;

        const text = new TextDecoder().decode(value);
        buffer += text;

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim()) {
            const trimmedLine = line.trim();
            // Send raw log to callback if registered
            if (this.rawLogCallback) {
              this.rawLogCallback(trimmedLine);
            }
            this.parseData(trimmedLine);
          }
        }
      }
    } catch (error) {
      console.error('Error reading from serial port:', error);
    }
  }

  private parseData(line: string): void {
    try {
      const parsed = JSON.parse(line);

      // Check if this is a ProfileList message (new format)
      if ('ProfileList' in parsed && Array.isArray(parsed.ProfileList)) {
        if (this.profilesCallback) {
          this.profilesCallback(parsed.ProfileList);
        }
        return;
      }

      // Check if this is an ActiveProfile message (new format)
      if ('ActiveProfile' in parsed && parsed.ActiveProfile) {
        if (this.activeProfileCallback) {
          this.activeProfileCallback(parsed.ActiveProfile);
        }
        return;
      }

      // Check if this is a StateUpdate message (new format)
      if ('StateUpdate' in parsed && parsed.StateUpdate) {
        const data = parsed.StateUpdate as ReflowData;
        // Add timestamp when data is received
        data.timestamp = Date.now();

        if (this.dataCallback) {
          this.dataCallback(data);
        }
        return;
      }

      // Otherwise treat as reflow data (legacy format)
      const data = parsed as ReflowData;
      // Add timestamp when data is received
      data.timestamp = Date.now();

      if (this.dataCallback) {
        this.dataCallback(data);
      }
    } catch (error) {
      console.warn('Failed to parse serial data:', line);
    }
  }

  async sendCommand(command: string): Promise<void> {
    if (!this.writer) {
      throw new Error('Serial port is not connected');
    }

    // For WRITE_PROFILE commands, ensure JSON is minified with no newlines
    let processedCommand = command;
    if (command.startsWith('WRITE_PROFILE ')) {
      // Remove any internal newlines or extra whitespace from the JSON part
      processedCommand = command.replace(/\s+/g, ' ');
    }

    const encoder = new TextEncoder();
    await this.writer.write(encoder.encode(processedCommand + '\n'));
  }

  setDataCallback(callback: SerialDataCallback): void {
    this.dataCallback = callback;
  }

  setProfilesCallback(callback: ProfilesCallback): void {
    this.profilesCallback = callback;
  }

  setActiveProfileCallback(callback: ActiveProfileCallback): void {
    this.activeProfileCallback = callback;
  }

  setRawLogCallback(callback: RawLogCallback): void {
    this.rawLogCallback = callback;
  }

  isConnected(): boolean {
    return this.port !== null && this.port.readable !== null;
  }
}

export const serialService = new SerialService();