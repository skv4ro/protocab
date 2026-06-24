interface OptionNode {
  code?: string;
  value?: unknown;
  attributes?: Array<{ code?: string; value?: unknown }>;
  options?: OptionNode[];
  inline?: OptionNode[];
}

export function extractModuleOptions(module: unknown): Record<string, string> {
  const options: Record<string, string> = {};

  if (!module || typeof module !== "object") {
    return options;
  }

  const root = module as OptionNode;
  walkNode(root, options);
  return options;
}

function walkNode(node: OptionNode, options: Record<string, string>): void {
  if (node.attributes) {
    for (const attribute of node.attributes) {
      storeOption(options, attribute.code, attribute.value);
    }
  }

  if (node.code && node.value !== undefined && !node.attributes) {
    storeOption(options, node.code, node.value);
  }

  for (const child of node.options ?? []) {
    walkNode(child, options);
  }

  for (const child of node.inline ?? []) {
    walkNode(child, options);
  }
}

function storeOption(options: Record<string, string>, code: string | undefined, value: unknown): void {
  if (!code || value === undefined || value === null) {
    return;
  }

  options[code] = typeof value === "string" ? value : JSON.stringify(value);
}
