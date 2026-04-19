import {
  formatInfectionLogLine,
  formatMoveLogLine,
  formatPosToken,
} from '../simulation/simulationFormat';
import type { SimulationResult } from '../simulation/simulationResult';

export function renderPlainTextOutput(result: Readonly<SimulationResult>): string {
  const lines: string[] = [];
  for (const event of result.events) {
    if (event.type === 'move') {
      lines.push(formatMoveLogLine(event.zombieId, event.position));
    } else {
      lines.push(formatInfectionLogLine(event.zombieId, event.position));
    }
  }
  lines.push(`zombies' positions:`);
  lines.push(result.summary.zombies.map((z) => formatPosToken(z.position)).join(''));
  lines.push(`creatures' positions:`);
  if (result.summary.creatures.length === 0) {
    lines.push('none');
  } else {
    lines.push(result.summary.creatures.map((c) => formatPosToken(c)).join(''));
  }
  return lines.join('\n');
}
