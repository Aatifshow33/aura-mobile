import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { BleManager, Device, State as BleState } from 'react-native-ble-plx';

// AURA ring BLE service/characteristic UUIDs (placeholders — replace with real firmware UUIDs)
const AURA_SERVICE_UUID = '0000FE00-0000-1000-8000-00805F9B34FB';
const BIOMETRICS_CHAR_UUID = '0000FE01-0000-1000-8000-00805F9B34FB';
const STATE_CHAR_UUID = '0000FE02-0000-1000-8000-00805F9B34FB';

export type RingStatus = 'idle' | 'scanning' | 'connecting' | 'connected' | 'disconnected' | 'unavailable';

export interface RingBiometrics {
  hrv: number;
  eda: number;
  spo2: number;
  temp: number;
  coherence: number;
  stateIdx: number;
}

export interface BleRingState {
  status: RingStatus;
  device: Device | null;
  biometrics: RingBiometrics | null;
  batteryLevel: number | null;
  firmwareVersion: string | null;
  startScan: () => void;
  stopScan: () => void;
  disconnect: () => void;
}

function parseBiometrics(base64: string): RingBiometrics | null {
  try {
    const bytes = Buffer.from(base64, 'base64');
    // Protocol: [hrv_hi, hrv_lo, eda, spo2, temp_hi, temp_lo, coherence, state_idx]
    const hrv = (bytes[0] << 8) | bytes[1];
    const eda = bytes[2];
    const spo2 = bytes[3];
    const temp = ((bytes[4] << 8) | bytes[5]) / 10;
    const coherence = bytes[6];
    const stateIdx = Math.min(bytes[7], 5);
    return { hrv, eda, spo2, temp, coherence, stateIdx };
  } catch {
    return null;
  }
}

export function useBleRing(): BleRingState {
  const [status, setStatus] = useState<RingStatus>('idle');
  const [device, setDevice] = useState<Device | null>(null);
  const [biometrics, setBiometrics] = useState<RingBiometrics | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [firmwareVersion, setFirmwareVersion] = useState<string | null>(null);

  const managerRef = useRef<BleManager | null>(null);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // BLE is not available on web
  const isSupported = Platform.OS !== 'web';

  useEffect(() => {
    if (!isSupported) {
      setStatus('unavailable');
      return;
    }

    const manager = new BleManager();
    managerRef.current = manager;

    const sub = manager.onStateChange((state) => {
      if (state === BleState.PoweredOff || state === BleState.Unauthorized) {
        setStatus('unavailable');
      }
    }, true);

    return () => {
      sub.remove();
      manager.stopDeviceScan();
      manager.destroy();
    };
  }, [isSupported]);

  const stopScan = useCallback(() => {
    managerRef.current?.stopDeviceScan();
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
    setStatus((s) => (s === 'scanning' ? 'idle' : s));
  }, []);

  const startScan = useCallback(() => {
    const manager = managerRef.current;
    if (!manager || status === 'connected' || status === 'unavailable') return;

    setStatus('scanning');

    // Auto-stop after 15 seconds
    scanTimeoutRef.current = setTimeout(() => {
      manager.stopDeviceScan();
      setStatus('idle');
    }, 15000);

    manager.startDeviceScan(
      [AURA_SERVICE_UUID],
      { allowDuplicates: false },
      async (error, scannedDevice) => {
        if (error) {
          setStatus('idle');
          return;
        }
        if (!scannedDevice) return;

        // Connect to first AURA ring found
        manager.stopDeviceScan();
        if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
        setStatus('connecting');

        try {
          const connected = await scannedDevice.connect({ autoConnect: false });
          await connected.discoverAllServicesAndCharacteristics();

          setDevice(connected);
          setStatus('connected');

          // Read firmware version
          try {
            const verChar = await connected.readCharacteristicForService(
              '0000180A-0000-1000-8000-00805F9B34FB',
              '00002A26-0000-1000-8000-00805F9B34FB',
            );
            if (verChar.value) {
              setFirmwareVersion(Buffer.from(verChar.value, 'base64').toString('utf8'));
            }
          } catch {}

          // Monitor biometrics characteristic
          connected.monitorCharacteristicForService(
            AURA_SERVICE_UUID,
            BIOMETRICS_CHAR_UUID,
            (err, char) => {
              if (err || !char?.value) return;
              const parsed = parseBiometrics(char.value);
              if (parsed) setBiometrics(parsed);
            },
          );

          // Handle disconnect
          connected.onDisconnected(() => {
            setStatus('disconnected');
            setDevice(null);
            setBiometrics(null);
            setBatteryLevel(null);
          });
        } catch {
          setStatus('idle');
        }
      },
    );
  }, [status]);

  const disconnect = useCallback(() => {
    device?.cancelConnection().catch(() => {});
    setStatus('idle');
    setDevice(null);
    setBiometrics(null);
    setBatteryLevel(null);
  }, [device]);

  return {
    status,
    device,
    biometrics,
    batteryLevel,
    firmwareVersion,
    startScan,
    stopScan,
    disconnect,
  };
}
