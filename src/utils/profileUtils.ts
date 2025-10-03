import type { ActiveProfile, ProfileStep } from '../types/serial';

export interface ProfileChartPoint {
  x: number; // time in seconds
  y: number; // temperature in celsius
}

export function convertProfileToChartData(profile: ActiveProfile): ProfileChartPoint[] {
  if (!profile || !profile.steps || profile.steps.length === 0) {
    return [];
  }

  const points: ProfileChartPoint[] = [];
  let currentTime = 0;

  // Add starting point at room temperature (25°C)
  points.push({ x: 0, y: 25 });

  for (const step of profile.steps) {
    // Add point at the end of this step's duration
    currentTime = step.target_time;
    points.push({
      x: currentTime,
      y: step.set_temperature
    });
  }

  return points;
}

export function getProfileStepAtTime(profile: ActiveProfile, timeSeconds: number): ProfileStep | null {
  if (!profile || !profile.steps || profile.steps.length === 0) {
    return null;
  }

  // Find the step that contains this time
  for (const step of profile.steps) {
    if (timeSeconds <= step.target_time) {
      return step;
    }
  }

  // If past all steps, return the last step
  return profile.steps[profile.steps.length - 1];
}

export function getTargetTemperatureAtTime(profile: ActiveProfile, timeSeconds: number): number {
  if (!profile || !profile.steps || profile.steps.length === 0) {
    return 25; // Room temperature default
  }

  // If before first step, return room temperature
  if (timeSeconds <= 0) {
    return 25;
  }

  // Find the two steps we're between for interpolation
  let prevTime = 0;
  let prevTemp = 25; // Start at room temperature

  for (const step of profile.steps) {
    if (timeSeconds <= step.target_time) {
      // Interpolate between previous and current step
      const timeDiff = step.target_time - prevTime;
      const tempDiff = step.set_temperature - prevTemp;
      const timeProgress = (timeSeconds - prevTime) / timeDiff;

      return prevTemp + (tempDiff * timeProgress);
    }

    prevTime = step.target_time;
    prevTemp = step.set_temperature;
  }

  // If past all steps, return the last step's temperature
  return profile.steps[profile.steps.length - 1].set_temperature;
}