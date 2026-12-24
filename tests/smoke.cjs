const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const base = process.env.BASE_URL || "http://localhost:3000/";
const route = (s = "") =>
  base + (s ? s + "/" : "") + (process.env.STATIC ? "index.html" : "");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const p = await browser.newPage({
    viewport: { width: 1366, height: 840 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text().slice(0, 280));
      console.log(errors.at(-1));
    }
  });
  p.setDefaultTimeout(7000);
  const el = (s) => p.locator(s);
  const btn = (name, s = "body") =>
    el(s).getByRole("button", { name, exact: true });
  const click = (name, s) => btn(name, s).click();
  const go = async (s) => {
    await p.goto(route(s), { waitUntil: "networkidle" });
    await p.waitForTimeout(200);
  };
  const fill = async (name) => {
    await el(".form input[name=name]").fill(name);
    await el(".form input[name=phone]").fill("9876543210");
    await el(".form input[name=email]").fill("demo@example.test");
  };
  try {
    await go();
    await el(".watch").click();
    await p.waitForFunction(
      () => document.querySelector("dialog video")?.currentTime > 0,
    );
    assert.equal(await el("dialog video").evaluate((v) => v.duration), 24);
    await p.keyboard.press("Escape");
    await click("Next scene");
    await el(".slide1").waitFor();
    await click("Next experience");
    await click("Next testimonial");
    await click("Kitchen", "#gallery");
    await el(".masonry button").first().click();
    await click("Next image");
    await click("Close");
    console.log("Film, carousel and gallery passed");
    await click("All", "#menu");
    assert.equal(await el(".dish").count(), 24);
    await el(".search input").fill("spanish");
    assert.equal(await el(".dish").count(), 1);
    await el(".dish").first().click();
    await click("Hot");
    await el("dialog input[type=checkbox]").first().check();
    await click("Increase quantity");
    await click("Add to Cart · ₹656");
    await el(".cartline").waitFor();
    await click("Decrease quantity");
    await el(".sum span").getByText("₹328").waitFor();
    await click("Demo Checkout");
    await click("Dine-in");
    await fill("Riya Sample");
    await click("Place Demo Order");
    await el(".success").waitFor();
    await click("Done");
    await click("Reserve a Table", "header");
    await fill("Test Guest");
    const future = new Date(Date.now() + 86400000 * 2)
      .toISOString()
      .slice(0, 10);
    await el("[type=date]").fill(future);
    await el("dialog select").first().selectOption("17:00");
    await click("Request Reservation");
    await el(".success").waitFor();
    await click("Done");
    await click("Enquire About Events");
    await fill("Event Guest");
    await el("textarea").fill("Tasting for six");
    await click("Send Enquiry");
    await el(".success").waitFor();
    await click("Done");
    await el(".news input").fill("demo@example.test");
    await click("Subscribe");
    await el(".news small").getByText(/Saved/).waitFor();
    console.log("Checkout total, request, event and newsletter passed");
    await go("contact");
    await fill("Contact Guest");
    await el("textarea").fill("Hello");
    await click("Send Enquiry");
    await el(".success").waitFor();
    await click("WhatsApp", ".contactPage");
    await el("dialog select").selectOption("Food enquiry");
    await el("dialog .quoted")
      .getByText(/food and drinks/)
      .waitFor();
    await click("Close");
    await go("admin");
    await click("Load sample records");
    await click("Remove sample records");
    await click("Orders", ".adminTabs");
    await el("tbody").getByText("Riya Sample").waitFor();
    await el("tbody select").selectOption("Completed");
    await click("Overview", ".adminTabs");
    await el(".stats").getByText("₹328").waitFor();
    await click("Reservations", ".adminTabs");
    await el("tbody select").selectOption("Confirmed");
    await click("Enquiries", ".adminTabs");
    assert.equal(await el("tbody tr").count(), 3);
    await click("Events", ".adminTabs");
    await el("tbody").getByText("Tasting for six").waitFor();
    console.log("Status changes, revenue, sample toggle and enquiries passed");
    await click("Menu", ".adminTabs");
    await el('input[aria-label="Espresso available"]').click();
    await el(".library").getByText("Unavailable").waitFor();
    await el('input[aria-label="Espresso available"]').click();
    await el(".library").getByText("Unavailable").waitFor({ state: "hidden" });
    await click("Edit Espresso");
    await el("dialog [name=price]").fill("155");
    await click("Save Changes");
    await el(".library").getByText("₹155").waitFor();
    await click("Add Item");
    await el("[name=name]").fill("New dish");
    await el("[name=desc]").fill("Specials");
    await el("[name=price]").fill("101");
    await click("Save Changes");
    await click("Delete New dish");
    await click("Remove");
    await el("dialog").waitFor({ state: "hidden" });
    await click("Gallery", ".adminTabs");
    await click("Add Photo");
    await el("[name=name]").fill("Demo Photo");
    await el("input[type=file]").setInputFiles("public/photos/espresso.webp");
    await click("Save Changes");
    await el(".library").getByText("Demo Photo").waitFor();
    await click("Business settings");
    await el("input[name=seating]").fill("Lounge,Window");
    await click("Save Settings");
    await el(".admin [role=status]").getByText(/saved/).waitFor();
    await go("reserve");
    assert.equal(await el("select[name=seat] option").count(), 2);
    console.log("Editing, upload and business settings passed");
    await p.setViewportSize({ width: 360, height: 760 });
    await go();
    await click("Open navigation");
    await el("dialog nav").getByText("Menu").click();
    await el(".dish").getByText("₹155").waitFor();
    assert.equal(await el('.masonry [alt="Demo Photo"]').count(), 1);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      360,
    );
    await el(".dish").first().click();
    assert(
      await el("dialog").evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    );
    await click("Close");
    assert.deepEqual(errors, []);
    console.log("Mobile navigation and saved changes passed");
  } catch (e) {
    if (process.env.DEBUG_SHOT)
      await p.screenshot({ path: process.env.DEBUG_SHOT });
    throw e;
  } finally {
    await browser.close();
  }
})();
