import { expect, test } from "@playwright/test";
import { z } from "zod";
import { fieldErrorsFromZod } from "../../src/lib/forms/shared";

test("maps the first zod issue of each field to its message", () => {
  const schema = z.object({
    name: z.string().min(2, "Enter your full name.").regex(/^[a-z]+$/i, "Letters only."),
    email: z.string().email("Enter a valid email address."),
    needs: z.array(z.string()).min(1, "Select at least one service.")
  });
  const result = schema.safeParse({ name: "1", email: "nope", needs: [] });

  expect(result.success).toBe(false);
  expect(fieldErrorsFromZod(result.error!)).toEqual({
    name: "Enter your full name.",
    email: "Enter a valid email address.",
    needs: "Select at least one service."
  });
});
