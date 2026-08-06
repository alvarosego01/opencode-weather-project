import { toggleUnit } from "../storage/settingsStorage.ts";
import { success, blank } from "../presentation/output.ts";
import { unitLabel } from "../utils/format.ts";

export async function toggleSettings(): Promise<void> {
  const newUnit = await toggleUnit();
  success(`  Unidad cambiada a ${unitLabel(newUnit)}.`);
  blank();
}
