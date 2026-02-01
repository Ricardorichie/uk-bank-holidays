import { validateDateWithinWindow, validateTitle } from "../core/validation";

test("title validation", () => {
  expect(validateTitle("")).toBeTruthy();
  expect(validateTitle("Ok")).toBeNull();
});

test("date window validation", () => {
  const now = new Date("2026-01-01");
  expect(validateDateWithinWindow("2027-01-01", now)).toBeTruthy();
  expect(validateDateWithinWindow("2026-03-01", now)).toBeNull();
});
