import { describe, expect, test } from "bun:test";
import { deviceOf } from "./device";

const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Safari/605.1.15";
const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile";
const windows =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile";

describe("deviceOf", () => {
  test("a Mac", () => expect(deviceOf(mac, 0)).toBe("mac"));
  test("an iPhone", () => expect(deviceOf(iphone, 5)).toBe("mobile"));
  test("an iPad calling itself a Mac", () => expect(deviceOf(mac, 5)).toBe("mobile"));
  test("Windows, with a touch screen or without", () => {
    expect(deviceOf(windows, 0)).toBe("other");
    expect(deviceOf(windows, 10)).toBe("other");
  });
  test("Android", () => expect(deviceOf(android, 5)).toBe("other"));
});
