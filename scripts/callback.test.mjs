import assert from "node:assert/strict";
import { test } from "node:test";
import COS from "cos-nodejs-sdk-v5";
import { handle_token } from "../js-out/app.main.mjs";
import { format_cirru_edn } from "../js-out/calcit.core.mjs";

test("COS callback handles error-only, success and invalid results", () => {
  const original = COS.prototype.getObjectUrl;
  const cases = [
    [(callback) => callback("synthetic error"), ":code 400"],
    [(callback) => callback(null, { Url: "https://example.invalid/synthetic" }), ":code 200"],
    [(callback) => callback(null, { Url: 42 }), ":code 500"],
    [(callback) => callback(null), ":code 500"],
  ];
  try {
    for (const [invoke, expected] of cases) {
      COS.prototype.getObjectUrl = (_options, callback) => {
        invoke(callback);
        return "";
      };
      let reply;
      handle_token("synthetic", "synthetic", "synthetic", "sample", (value) => {
        reply = value;
      });
      assert.ok(reply, "callback must produce a reply");
      assert.ok(format_cirru_edn(reply).includes(expected), "unexpected reply status");
    }
  } finally {
    COS.prototype.getObjectUrl = original;
  }
});
