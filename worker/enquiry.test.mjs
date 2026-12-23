import assert from "node:assert/strict";
import test from "node:test";
import { handleEnquiry, honeypotFilled, notifyAllowed, validateEnquiry } from "./enquiry.js";

function memoryDb() {
  const rows = [];
  const rates = new Map();
  return {
    rows,
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() {
              if (sql.includes("FROM enquiry_rate")) {
                const count = rates.get(`${values[0]}:${values[1]}`) || 0;
                return count ? { count } : null;
              }
              return null;
            },
            async run() {
              if (sql.includes("INSERT INTO enquiry_rate")) {
                const key = `${values[0]}:${values[1]}`;
                rates.set(key, (rates.get(key) || 0) + 1);
              }
              if (sql.includes("INSERT OR IGNORE INTO enquiries")) rows.push(values);
            },
          };
        },
      };
    },
  };
}

function request(body, url = "https://preview.example/api/enquiry") {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "Sec-Fetch-Site": "same-origin",
      "CF-Connecting-IP": "203.0.113.10",
    },
    body: JSON.stringify(body),
  });
}

const valid = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Mei Ling",
  phone: "0123456789",
  details: "Dinner for 20 tables",
  page: "/en/enquire/",
  locale: "en",
  company_website: "",
};

test("honeypot detects a filled company field", () => {
  assert.equal(honeypotFilled({ company_website: "https://spam.test" }), true);
  assert.equal(honeypotFilled({ company_website: "" }), false);
});

test("validation rejects a short name and accepts a phone enquiry", () => {
  assert.equal(validateEnquiry({ ...valid, name: "A" }).ok, false);
  assert.equal(validateEnquiry(valid).ok, true);
});

test("honeypot submission does not insert", async () => {
  const db = memoryDb();
  const response = await handleEnquiry(request({ ...valid, company_website: "bot" }), { DB: db });
  assert.equal(response.status, 200);
  assert.equal(db.rows.length, 0);
});

test("invalid enquiry does not insert", async () => {
  const db = memoryDb();
  const response = await handleEnquiry(request({ ...valid, phone: "12", email: "" }), { DB: db });
  assert.equal(response.status, 400);
  assert.equal(db.rows.length, 0);
});

test("sixth request in a minute is rate limited", async () => {
  const db = memoryDb();
  let last = 0;
  for (let i = 0; i < 6; i += 1) {
    const response = await handleEnquiry(request({ ...valid, id: `11111111-1111-4111-8111-11111111111${i}` }), { DB: db });
    last = response.status;
  }
  assert.equal(last, 429);
  assert.equal(db.rows.length, 5);
});

test("valid enquiry inserts one preview row", async () => {
  const db = memoryDb();
  const response = await handleEnquiry(request(valid), { DB: db });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.ok, true);
  assert.equal(payload.preview, true);
  assert.equal(db.rows.length, 1);
  assert.equal(db.rows[0][2], "Mei Ling");
  assert.equal(db.rows[0][27], 1);
});

test("notification stays off unless every gate is set and the host is production", () => {
  const env = {
    NOTIFY_ENABLED: "true",
    RESEND_API_KEY: "key",
    NOTIFY_EMAIL_TO: "desk@example.test",
    NOTIFY_EMAIL_FROM: "WedBasket <desk@example.test>",
    PRODUCTION_HOST: "weddings.example",
  };
  assert.equal(notifyAllowed(request(valid, "https://preview.example/api/enquiry"), env), false);
  assert.equal(notifyAllowed(request(valid, "https://weddings.example/api/enquiry"), env), true);
  assert.equal(notifyAllowed(request(valid, "https://weddings.example/api/enquiry"), { ...env, NOTIFY_ENABLED: "" }), false);
});

test("turnstile fails closed when keys are set and the token is missing", async () => {
  const db = memoryDb();
  const response = await handleEnquiry(request(valid), {
    DB: db,
    TURNSTILE_SITE_KEY: "site",
    TURNSTILE_SECRET: "secret",
  });
  assert.equal(response.status, 403);
  assert.equal(db.rows.length, 0);
});
