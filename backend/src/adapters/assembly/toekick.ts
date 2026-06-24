interface ProdboardModule {
  code?: string;
  moduleUuid?: string;
  physicalSize?: { y?: number };
  moduleSize?: { y?: number };
  design?: { injectedTo?: unknown[] };
  inline?: unknown[];
}

const TOEKICK_CODES = new Set(["toekick", "plinth"]);

export function findToeHeight(
  cabinet: ProdboardModule,
  modules: ProdboardModule[]
): number | undefined {
  const targetUuids = collectModuleUuids(cabinet);

  for (const module of modules) {
    const code = module.code?.toLowerCase() ?? "";
    if (!TOEKICK_CODES.has(code)) {
      continue;
    }

    const injectedTo = module.design?.injectedTo;
    if (!Array.isArray(injectedTo)) {
      continue;
    }

    const linked = injectedTo.some((id) => targetUuids.has(String(id)));
    if (!linked) {
      continue;
    }

    const height = module.physicalSize?.y ?? module.moduleSize?.y;
    if (height !== undefined && height > 0) {
      return height;
    }
  }

  return undefined;
}

function collectModuleUuids(module: ProdboardModule): Set<string> {
  const ids = new Set<string>();

  if (module.moduleUuid) {
    ids.add(module.moduleUuid);
  }

  walkInline(module.inline, ids);
  return ids;
}

function walkInline(inline: unknown, ids: Set<string>): void {
  if (!Array.isArray(inline)) {
    return;
  }

  for (const item of inline) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const child = item as ProdboardModule;
    if (child.moduleUuid) {
      ids.add(child.moduleUuid);
    }
    walkInline(child.inline, ids);
  }
}
