import assert from "node:assert/strict";
import { test } from "node:test";
import { stationReturnTarget } from "../src/lib/station-navigation.ts";

test("return destinations preserve the original problem, chapter, filters and domain", () => {
  for (const href of ["/p/P1001?training=123&trainingNode=4#code", "/d/team/p/42?lang=zh", "/training/123#node-4", "/training?category=XCPC&view=enrolled", "/workbench", "/mistakes?filter=open", "/record/123", "/ai/projects/agent-starter"]) {
    assert.equal(stationReturnTarget(href)?.href, href);
  }
  assert.equal(stationReturnTarget("/p/42")?.label, "回到刚才的题目");
});

test("return destinations reject external, executable and unrelated routes", () => {
  for (const href of [null, "", "https://dfacm.xyz/p/42", "//example.com/p/42", "/\\example.com/p/42", "javascript:alert(1)", "/p/a\nb", "/p/%2fexample.com", "/p/%5cexample.com", "/p/../../account", "/wellbeing", "/user/logout", "/set_theme?theme=dark", "/p/" + "a".repeat(2050)]) {
    assert.equal(stationReturnTarget(href), null, String(href));
  }
});
