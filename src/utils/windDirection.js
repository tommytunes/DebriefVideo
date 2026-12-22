import { findTelemetryRange } from './FindTelemetryData.js';

// Circular mean, so 350° and 10° average to 0°. Returns null if there are no readings in the window.
export function windDirection(telemetry, absoluteTime, durationMs) {
    let sin = 0, cos = 0;
    for (const { windDirection: deg } of findTelemetryRange(telemetry, absoluteTime, durationMs)) {
        if (!Number.isFinite(deg)) continue;
        sin += Math.sin(deg * Math.PI / 180);
        cos += Math.cos(deg * Math.PI / 180);
    }
    if (sin === 0 && cos === 0) return null;
    return (Math.atan2(sin, cos) * 180 / Math.PI + 360) % 360;
}
