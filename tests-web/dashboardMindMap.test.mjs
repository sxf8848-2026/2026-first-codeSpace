import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildMindMapCurve } from "../src/services/dashboardMindMap.ts";

test("builds a smooth horizontal curve for a desktop navigation branch", () => {
  assert.equal(
    buildMindMapCurve({ x: 120, y: 80 }, { x: 360, y: 160 }, "horizontal"),
    "M 120 80 C 240 80, 240 160, 360 160",
  );
});

test("builds a smooth vertical curve for a narrow navigation branch", () => {
  assert.equal(
    buildMindMapCurve({ x: 120, y: 80 }, { x: 180, y: 240 }, "vertical"),
    "M 120 80 C 120 160, 180 160, 180 240",
  );
});

test("uses two navigation branches per desktop row and returns to one column on narrow screens", () => {
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(styles, /\.dashboard-navigation-items\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/s);
  assert.match(styles, /@media \(max-width: 720px\)\s*\{[\s\S]*?\.dashboard-navigation-items\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\);/s);
});

test("keeps page navigation and frequent-mark controls as separate dashboard buttons", () => {
  const component = readFileSync(new URL("../src/components/AppSections.tsx", import.meta.url), "utf8");
  const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(component, /className="dashboard-navigation-branch-link"[\s\S]*?onClick=\{\(\) => onNavigate\(item\.view\)\}/);
  assert.match(component, /className=\{`dashboard-navigation-favorite \$\{frequent \? "active" : ""\}`\}[\s\S]*?onClick=\{\(\) => onToggleFrequent\(item\.view\)\}/);
  assert.match(component, /aria-label=\{`\$\{frequent \? "取消常用" : "设为常用"\}：\$\{item\.label\}`\}/);
  assert.match(styles, /\.dashboard-navigation-favorite\s*\{[^}]*position:\s*absolute;[^}]*cursor:\s*pointer;/s);
});
