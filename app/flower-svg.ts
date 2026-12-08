import { flowerParts, pickToPart } from "./flower-parts";

export const FLOWER_VIEWBOX = "0 0 560 660";

export function buildFlowerInnerSvg(picks: Record<string, string>): string {
  const coreId = pickToPart.motivation[picks.motivation as keyof typeof pickToPart.motivation] ?? "a-1";
  const leafId = pickToPart.interest[picks.interest as keyof typeof pickToPart.interest] ?? "b-1";
  const stemId = pickToPart.action[picks.action as keyof typeof pickToPart.action] ?? "c-1";
  const petalId = pickToPart.quality[picks.quality as keyof typeof pickToPart.quality] ?? "d-1";

  const core = flowerParts[coreId];
  const leaf = flowerParts[leafId];
  const stem = flowerParts[stemId];
  const petal = flowerParts[petalId];

  const cx = 280;
  const cy = 260;

  return [
    `<g transform="translate(${cx - stem.width / 2} ${cy})">${stem.body}</g>`,
    `<g transform="translate(${cx - leaf.width / 2} ${470 - leaf.height / 2})">${leaf.body}</g>`,
    `<g transform="translate(${cx - petal.width / 2} ${cy - petal.height / 2})">${petal.body}</g>`,
    `<g transform="translate(${cx - core.width / 2} ${cy - core.height / 2})">${core.body}</g>`,
  ].join("");
}

export function buildFlowerSvg(picks: Record<string, string>): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FLOWER_VIEWBOX}" role="img" aria-label="花のイラスト">${buildFlowerInnerSvg(picks)}</svg>`;
}
