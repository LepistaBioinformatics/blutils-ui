import type { Messages, Translation } from "@/i18n";
import { charts } from "./charts";
import { databases } from "./databases";
import { docs } from "./docs";
import { records } from "./records";
import { results } from "./results";
import { shell } from "./shell";

export const ptBR: Translation<Messages> = { shell, results, records, charts, databases, docs };
