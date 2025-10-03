import type { TemperatureDataPoint } from '../hooks/useTemperatureChart';

export interface StepMetrics {
  stepName: string;
  target: number;
  duration: number;
  meanError: number;
  maxError: number;
  ssError: number;
  overshoot: number;
  riseTime: number;
  oscillations: number;
}

export interface Recommendation {
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  issue: string;
  action: string;
}

export interface AnalysisResult {
  metrics: StepMetrics[];
  recommendations: Recommendation[];
  suggestedPID: {
    kp: number;
    ki: number;
    kd: number;
  };
  summary: {
    totalRuntime: number;
    stepsCompleted: number;
    avgOvershoot: number;
    avgOscillations: number;
    maxSsError: number;
  };
  currentPID: {
    kp: number;
    ki: number;
    kd: number;
  };
}

function analyzeStep(stepData: TemperatureDataPoint[], stepName: string): StepMetrics | null {
  if (stepData.length === 0) return null;

  // Filter only Running status
  const running = stepData.filter(d => d.status === 'Running');
  if (running.length === 0) return null;

  const target = running[0].targetTemp;
  const startTime = running[0].processTime / 1000; // Convert ms to s
  const endTime = running[running.length - 1].processTime / 1000;
  const startTemp = running[0].currentTemp;

  // Calculate metrics
  const errors = running.map(d => d.targetTemp - d.currentTemp);
  const temps = running.map(d => d.currentTemp);

  const meanError = errors.reduce((sum, e) => sum + e, 0) / errors.length;
  const maxError = Math.max(...errors.map(e => Math.abs(e)));
  const ssError = errors.slice(-10).reduce((sum, e) => sum + e, 0) / Math.min(10, errors.length);

  // Find overshoot
  const isCooling = stepName.includes('Cool') || stepName === 'Cooling';
  let overshoot = 0;
  if (!isCooling) {
    const maxTemp = Math.max(...temps);
    if (maxTemp > target) {
      overshoot = maxTemp - target;
    }
  }

  // Rise time (time to 90% of target)
  let riseTime = 0;
  const ninetyPercent = startTemp + 0.9 * (target - startTemp);
  for (const d of running) {
    if (!isCooling && d.currentTemp >= ninetyPercent) {
      riseTime = d.processTime / 1000 - startTime;
      break;
    } else if (isCooling && d.currentTemp <= ninetyPercent) {
      riseTime = d.processTime / 1000 - startTime;
      break;
    }
  }

  // Count oscillations
  let signChanges = 0;
  for (let i = 1; i < errors.length; i++) {
    if ((errors[i - 1] > 0) !== (errors[i] > 0)) {
      signChanges++;
    }
  }
  const oscillations = signChanges / 2.0;

  return {
    stepName,
    target,
    duration: endTime - startTime,
    meanError,
    maxError,
    ssError,
    overshoot,
    riseTime,
    oscillations,
  };
}

export function analyzePID(data: TemperatureDataPoint[]): AnalysisResult {
  if (data.length === 0) {
    throw new Error('No data available for analysis');
  }

  // Get current PID from latest data point
  const currentPID = {
    kp: data[data.length - 1].pidKp,
    ki: data[data.length - 1].pidKi,
    kd: data[data.length - 1].pidKd,
  };

  // Group by step
  const steps: { [key: string]: TemperatureDataPoint[] } = {};
  for (const d of data) {
    if (!steps[d.step]) {
      steps[d.step] = [];
    }
    steps[d.step].push(d);
  }

  // Analyze each step
  const allMetrics: StepMetrics[] = [];
  for (const stepName of Object.keys(steps).sort()) {
    const metrics = analyzeStep(steps[stepName], stepName);
    if (metrics) {
      allMetrics.push(metrics);
    }
  }

  if (allMetrics.length === 0) {
    throw new Error('No running steps found in data');
  }

  // Calculate summary statistics
  const avgOvershoot = allMetrics.reduce((sum, m) => sum + m.overshoot, 0) / allMetrics.length;
  const avgOscillations = allMetrics.reduce((sum, m) => sum + m.oscillations, 0) / allMetrics.length;
  const maxSsError = Math.max(...allMetrics.map(m => Math.abs(m.ssError)));

  // Generate recommendations
  const recommendations: Recommendation[] = [];

  if (maxSsError > 5) {
    recommendations.push({
      priority: 'HIGH',
      issue: 'High steady-state error',
      action: `Increase Ki from ${currentPID.ki.toFixed(1)} to ${(currentPID.ki + 0.25).toFixed(1)}`,
    });
  }

  if (avgOvershoot > 10) {
    recommendations.push({
      priority: 'HIGH',
      issue: 'Excessive overshoot',
      action: `Decrease Kp from ${currentPID.kp.toFixed(1)} to ${(currentPID.kp * 0.8).toFixed(1)}`,
    });
  } else if (avgOvershoot > 5) {
    recommendations.push({
      priority: 'MEDIUM',
      issue: 'Moderate overshoot detected',
      action: `Add derivative term: Kd = ${(currentPID.kd + 0.3).toFixed(1)}`,
    });
  }

  if (avgOscillations > 3) {
    recommendations.push({
      priority: 'HIGH',
      issue: 'System oscillating',
      action: `Reduce Kp to ${(currentPID.kp * 0.7).toFixed(1)} and Ki to ${(currentPID.ki * 0.8).toFixed(1)}`,
    });
  }

  // Check for slow response
  const slowSteps = allMetrics.filter(m => m.riseTime > m.duration * 0.6).length;
  if (slowSteps > allMetrics.length / 2) {
    recommendations.push({
      priority: 'MEDIUM',
      issue: 'Slow response time',
      action: `Increase Kp from ${currentPID.kp.toFixed(1)} to ${(currentPID.kp * 1.3).toFixed(1)}`,
    });
  }

  // Calculate suggested PID values
  let newKp = currentPID.kp;
  let newKi = currentPID.ki;
  let newKd = currentPID.kd;

  if (maxSsError > 5) {
    newKi += 0.25;
  }
  if (avgOvershoot > 10) {
    newKp *= 0.8;
  } else if (avgOvershoot > 5) {
    newKd += 0.3;
  }
  if (avgOscillations > 3) {
    newKp *= 0.7;
    newKi *= 0.8;
  }
  if (slowSteps > allMetrics.length / 2) {
    newKp *= 1.3;
  }

  return {
    metrics: allMetrics,
    recommendations,
    suggestedPID: {
      kp: newKp,
      ki: newKi,
      kd: newKd,
    },
    summary: {
      totalRuntime: data[data.length - 1].processTime / 1000,
      stepsCompleted: allMetrics.length,
      avgOvershoot,
      avgOscillations,
      maxSsError,
    },
    currentPID,
  };
}
