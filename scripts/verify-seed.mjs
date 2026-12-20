import { readFile } from "node:fs/promises";

const packs = JSON.parse(await readFile(new URL("../data/wave1-packs.json", import.meta.url), "utf8"));
if (!Array.isArray(packs) || packs.length !== 15) {
  throw new Error(`Expected 15 packs, found ${packs.length}`);
}
let probes = 0;
for (const pack of packs) {
  if (!/^PM-\d{2}$/.test(pack.packId)) throw new Error(`Bad pack id ${pack.packId}`);
  if (pack.probes.length !== 10) throw new Error(`${pack.packId} has ${pack.probes.length} probes`);
  for (const probe of pack.probes) {
    probes += 1;
    const types = new Set(probe.items.map((item) => item.type));
    for (const needed of ["mc", "tf", "fill", "oe"]) {
      if (!types.has(needed)) throw new Error(`${probe.id} missing ${needed}`);
    }
    const mc = probe.items.find((item) => item.type === "mc");
    if (!mc.options?.[mc.answerIndex]) throw new Error(`${probe.id} has an invalid multiple-choice key`);
    for (const item of probe.items) {
      if (item.type === "fill" && !item.answer) throw new Error(`${probe.id} fill item missing answer`);
      if (item.type === "oe" && !item.rubric) throw new Error(`${probe.id} open-ended item missing rubric`);
    }
  }
}
if (probes !== 150) throw new Error(`Expected 150 probes, found ${probes}`);
console.log(`Seed OK: ${packs.length} packs, ${probes} probes, all four question types present.`);
