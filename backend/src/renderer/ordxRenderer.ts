import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Handlebars from "handlebars";
import type { CVProject } from "../models/cvProject.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.join(__dirname, "..", "templates");

let compiled: HandlebarsTemplateDelegate | null = null;

function loadTemplate(name: string): string {
  return fs.readFileSync(path.join(templatesDir, `${name}.hbs`), "utf8");
}

function getCompiler(): HandlebarsTemplateDelegate {
  const cacheTemplates = process.env.NODE_ENV === "production";

  if (compiled && cacheTemplates) {
    return compiled;
  }

  Handlebars.registerPartial("room", loadTemplate("room"));
  Handlebars.registerPartial("wall", loadTemplate("wall"));
  Handlebars.registerPartial("interiorSplit", loadTemplate("interiorSplit"));
  Handlebars.registerPartial("assembly", loadTemplate("assembly"));

  const jobSource = loadTemplate("job");
  compiled = Handlebars.compile(jobSource, { noEscape: true });
  return compiled;
}

export function renderOrdx(project: CVProject): string {
  const template = getCompiler();
  return template(project);
}
