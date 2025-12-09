// Web Serial API Type Definitions
declare global {
  interface Navigator {
    serial: Serial;
  }

  interface Serial {
    requestPort(): Promise<SerialPort>;
    getPorts(): Promise<SerialPort[]>;
  }

  interface SerialPort {
    open(options: SerialOptions): Promise<void>;
    close(): Promise<void>;
    readable: ReadableStream<Uint8Array> | null;
    writable: WritableStream<Uint8Array> | null;
    getInfo(): SerialPortInfo;
  }
}

export interface SerialPortInfo {
  usbVendorId?: number;
  usbProductId?: number;
}

export interface SerialOptions {
  baudRate: number;
  dataBits?: 7 | 8;
  stopBits?: 1 | 2;
  parity?: 'none' | 'even' | 'odd';
  bufferSize?: number;
  flowControl?: 'none' | 'hardware';
}

export interface SerialConnection {
  port: SerialPort | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface ReflowData {
  status: string;
  target_temperature: number;
  current_temperature: number;
  door_closed: boolean;
  fan: boolean;
  light: boolean;
  heater_power: number;
  timer: number;
  current_step: string;
  current_profile: string;
  error_message: string;
  pid_kp: number;
  pid_ki: number;
  pid_kd: number;
  pid_p_term: number;
  pid_i_term: number;
  pid_d_term: number;
  timestamp?: number; // Added by the UI when data is received
}

export interface ProfilesMessage {
  profiles: string[];
}

export interface ProfileStep {
  step_name: string;
  set_temperature: number;
  target_time: number;
  step_time: number;
  max_rate: number;
  is_cooling: boolean;
  has_fan: boolean;
}

export interface ActiveProfile {
  name: string;
  steps: ProfileStep[];
}

export interface ReflowProfile {
  name: string;
  steps: ProfileStep[];
}

export interface ActiveProfileMessage {
  active_profile: ActiveProfile;
}

export type SerialDataCallback = (data: ReflowData) => void;
export type ProfilesCallback = (profiles: string[]) => void;
export type ActiveProfileCallback = (profile: ActiveProfile) => void;
export type RawLogCallback = (line: string) => void;