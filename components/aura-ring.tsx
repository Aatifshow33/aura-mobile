import React, { useEffect, useRef, useState, memo } from 'react';
import { View } from 'react-native';
import { AuraState, getLEDBrightness } from '@/constants/states';

interface AuraRingProps {
  state: AuraState;
  size?: number;
  ledCount?: number;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

const LED_INTERVAL_MS = 50;

export const AuraRing = memo(function AuraRing({
  state,
  size = 120,
  ledCount = 16,
}: AuraRingProps) {
  const timeRef = useRef(0);
  const [brightnesses, setBrightnesses] = useState<number[]>(() =>
    Array.from({ length: ledCount }, () => 0.5),
  );

  useEffect(() => {
    timeRef.current = 0;
    const interval = setInterval(() => {
      timeRef.current += LED_INTERVAL_MS / 1000;
      const t = timeRef.current;
      setBrightnesses(
        Array.from({ length: ledCount }, (_, i) =>
          getLEDBrightness(state.pattern, state.speed, t, i, ledCount),
        ),
      );
    }, LED_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [state.pattern, state.speed, ledCount]);

  const center = size / 2;
  const radius = size * 0.39;
  const ringWidth = Math.max(4, size * 0.14);
  const ledRadius = Math.max(2, size * 0.038);
  const glowRadius = ledRadius * 2.2;
  const rgb = hexToRgb(state.color);

  return (
    <View style={{ width: size, height: size }}>
      {/* Outer glow ring */}
      <View
        style={{
          position: 'absolute',
          top: -6,
          left: -6,
          width: size + 12,
          height: size + 12,
          borderRadius: (size + 12) / 2,
          borderWidth: 1,
          borderColor: state.color,
          opacity: 0.18,
        }}
      />

      {/* Ring track */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ringWidth,
          borderColor: '#0f0f0f',
        }}
      />

      {/* Center fill */}
      <View
        style={{
          position: 'absolute',
          top: ringWidth,
          left: ringWidth,
          width: size - ringWidth * 2,
          height: size - ringWidth * 2,
          borderRadius: (size - ringWidth * 2) / 2,
          backgroundColor: '#080808',
        }}
      />

      {/* LED dots */}
      {brightnesses.map((brightness, i) => {
        const angle = (i / ledCount) * Math.PI * 2 - Math.PI / 2;
        const cx = center + Math.cos(angle) * radius;
        const cy = center + Math.sin(angle) * radius;

        return (
          <React.Fragment key={i}>
            {/* Glow halo */}
            <View
              style={{
                position: 'absolute',
                left: cx - glowRadius,
                top: cy - glowRadius,
                width: glowRadius * 2,
                height: glowRadius * 2,
                borderRadius: glowRadius,
                backgroundColor: `rgba(${rgb.r},${rgb.g},${rgb.b},${brightness * 0.35})`,
              }}
            />
            {/* LED core */}
            <View
              style={{
                position: 'absolute',
                left: cx - ledRadius,
                top: cy - ledRadius,
                width: ledRadius * 2,
                height: ledRadius * 2,
                borderRadius: ledRadius,
                backgroundColor: `rgba(${rgb.r},${rgb.g},${rgb.b},${brightness})`,
                shadowColor: state.color,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: brightness * 0.9,
                shadowRadius: ledRadius * 2.5,
              }}
            />
          </React.Fragment>
        );
      })}
    </View>
  );
});
