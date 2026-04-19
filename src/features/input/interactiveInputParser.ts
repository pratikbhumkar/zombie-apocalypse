export function parseCoordinate(value: string, label: string): { x: number; y: number } {
  const trimmed = value.trim();
  const match = trimmed.match(/^\((\d+),(\d+)\)$/);
  if (!match) {
    throw new Error(`${label} must be in format (x,y)`);
  }
  return { x: Number(match[1]), y: Number(match[2]) };
}

export function parseCreatureLine(value: string): { x: number; y: number }[] {
  const trimmed = value.trim();
  if (trimmed === '') {
    return [];
  }
  const tokenPattern = /\((\d+),(\d+)\)/g;
  const result: { x: number; y: number }[] = [];
  let reconstructed = '';
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(trimmed)) !== null) {
    reconstructed += match[0];
    result.push({ x: Number(match[1]), y: Number(match[2]) });
  }
  if (reconstructed !== trimmed) {
    throw new Error('Creatures must be concatenated tokens like (0,1)(1,2) or empty');
  }
  return result;
}
