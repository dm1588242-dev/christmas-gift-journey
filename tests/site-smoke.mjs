import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.SITE_URL || "https://christmas-gift-journey.dm1588242.workers.dev/";
const out = "artifacts";
await fs.mkdir(out, { recursive: true });

async function waitForSite() {
  let last;
  for (let i = 0; i < 24; i++) {
    try {
      const response = await fetch(base, { cache: "no-store" });
      if (response.ok) return;
      last = new Error("HTTP " + response.status);
    } catch (error) { last = error; }
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  throw new Error("Live site did not become reachable: " + last);
}

await waitForSite();
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const response = await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  assert.equal(response.status(), 200, "homepage must return HTTP 200");
  assert.match(await page.title(), /Christmas Gift Journey/i);

  // Chapter 1: all role choices must be selectable.
  await page.locator("#start").click();
  await page.waitForTimeout(500);
  if (!(await page.locator("#s1").evaluate(el => el.classList.contains("active")))) {
    console.log("DEBUG start screen:", await page.locator("#s0").getAttribute("class"), await page.locator("#s1").getAttribute("class"));
    console.log("DEBUG page errors:", errors);
    console.log("DEBUG app script:", await page.locator("script[src*='app.js']").getAttribute("src"));
    throw new Error("Start button did not activate chapter 1");
  }
  for (const role of ["Santa Claus", "Christmas Elf", "Reindeer", "Snowman"]) {
    const option = page.locator('#s1 button[data-v="' + role + '"]');
    await option.click();
    await assert.equal(await option.getAttribute("class").then(v => v.includes("selected")), true);
  }
  await page.locator("#s1 button[data-v='Christmas Elf']").click();
  await page.locator("#next").click();

  // Chapter 2: all recipient choices and custom name.
  for (const recipient of ["Someone I Love", "My Family", "My Partner", "My Best Friend", "Someone Far Away", "Myself"]) {
    const option = page.locator('#s2 button[data-v="' + recipient + '"]');
    await option.click();
    assert.equal((await option.getAttribute("class")).includes("selected"), true);
  }
  await page.locator("#s2 button[data-v='Someone I Love']").click();
  await page.locator("#name").fill("Alex");
  await page.locator("#next").click();

  // Chapter 3: all six gift types must update the meaning and remain selectable.
  const gifts = ["A Hug in a Box", "A Wish Star", "A Memory Box", "A Little Warmth", "A Secret Letter", "A Mystery Gift"];
  for (const gift of gifts) {
    const option = page.locator('#s3 button[data-v="' + gift + '"]');
    await option.click();
    assert.equal((await option.getAttribute("class")).includes("selected"), true);
    assert.notEqual((await page.locator("#meaning").innerText()).trim(), "");
  }
  await page.locator("#s3 button[data-v='A Wish Star']").click();
  await page.locator("#next").click();

  // Chapter 4: eight distinct local 3:2 gift photos, with no live card panel.
  assert.equal(await page.locator("#giftPhoto").getAttribute("src"), "/gift-01-storybook.webp", "the storybook must be the default large preview");
  assert.equal(await page.locator('#paperChoices [data-paper="red"]').getAttribute("aria-pressed"), "true", "the storybook must be selected by default");

  const photoFiles = {
    red:"gift-01-storybook.webp", green:"gift-02-drawer.webp", blue:"gift-03-snowglobe.webp", gold:"gift-04-gingerbread.webp",
    kraft:"gift-05-treasure-chest.webp", silver:"gift-06-round-hatbox.webp", candy:"gift-07-woodland-lantern.webp", emerald:"gift-08-santa-mailbox.webp"
  };
  assert.equal(await page.locator("#s4 .live-card-template").isVisible(), false, "live card preview must be hidden during customization");
  assert.equal(await page.locator("#paperChoices [data-paper]").count(), 8, "eight gift styles must be available");
  for (const [paper, file] of Object.entries(photoFiles)) {
    const option = page.locator('#paperChoices [data-paper="' + paper + '"]');
    await option.click();
    assert.equal(await option.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator("#giftPhoto").getAttribute("src"), "/" + file, "each gift option must use its own local image asset");
    assert.equal(await page.locator("#preview").getAttribute("data-paper"), paper);
    await page.locator("#giftPhoto").evaluate(img => img.decode());
    assert.ok(await page.locator("#giftPhoto").evaluate(img => img.naturalWidth === 1536 && img.naturalHeight === 1024), "every gift image must be an independent 1536x1024 source");
  }
  const desktopColumns = await page.locator("#paperChoices").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  const desktopRows = await page.locator("#paperChoices").evaluate(el => getComputedStyle(el).gridTemplateRows.split(" ").length);
  assert.equal(desktopColumns, 4, "desktop wrapping options must use four columns");
  assert.equal(desktopRows, 2, "desktop wrapping options must use two rows");
  await page.locator('#paperChoices [data-paper="kraft"]').click();
  assert.equal(await page.locator("#liveCardGiftPhoto").getAttribute("src"), "/gift-05-treasure-chest.webp", "the selected treasure chest photo must be carried into the card template");
  assert.equal(await page.locator("#liveCardStyleName").innerText(), "VINTAGE TREASURE CHEST", "the selected packaging name must be carried into the card template");
  await page.locator("#message").fill("May your days be bright, warm, and full of little wonders.");
  assert.equal(await page.locator("#liveCardMessage").innerText(), "May your days be bright, warm, and full of little wonders.");
  assert.equal(await page.locator("#liveCardTo").innerText(), "ALEX");
  assert.equal(await page.locator("#liveCardGift").innerText(), "A Wish Star");
  await page.locator("#giftPhoto").evaluate(img => img.decode());
  assert.ok(await page.locator("#giftPhoto").evaluate(img => img.naturalWidth >= 480), "main gift photograph must load at its intended display resolution");
  assert.equal(await page.locator("#giftPhoto").evaluate(img => getComputedStyle(img).objectFit), "contain", "large gift photo must show its full uncropped frame");
  assert.equal(await page.locator("#giftPhoto").evaluate(img => getComputedStyle(img).objectPosition), "50% 50%", "large gift photo must be centered inside its frame");
  assert.equal(await page.locator("#giftPhoto").evaluate(img => parseFloat(getComputedStyle(img).paddingTop)), 0, "photo edges must not be inset by padding");
  assert.equal(await page.locator("#giftArt").evaluate(el => getComputedStyle(el).position), "relative", "photo frame must be a normal independent layout block");
  assert.ok(await page.locator("#giftPhoto").evaluate(img => {
    const box = img.getBoundingClientRect();
    return Math.abs(box.width / box.height - img.naturalWidth / img.naturalHeight) < .03;
  }), "large photo must display at its native aspect ratio with no side letterboxing");
  const photoFrameRatio = await page.locator("#giftArt").evaluate(el => {
    const box = el.getBoundingClientRect();
    return box.width / box.height;
  });
  assert.ok(Math.abs(photoFrameRatio - 1.5) < .02, "gift photo frame must use a horizontal 3:2 ratio");
  const captionGap = await page.locator("#s4 .preview-caption").evaluate(el => {
    const caption = el.getBoundingClientRect();
    const photo = document.querySelector("#giftArt").getBoundingClientRect();
    return caption.top - photo.bottom;
  });
  assert.ok(captionGap >= 12, "gift title must sit below the photo with comfortable spacing");
  assert.equal(await page.locator("#giftArt").evaluate(el => getComputedStyle(el, "::after").display), "none", "no decorative gradient should cover the photograph");
  assert.equal(await page.locator("#s4 .preview-caption").evaluate(el => getComputedStyle(el).position), "relative", "caption must sit outside the photo, not overlay it");
  assert.equal(await page.locator("#s4 .preview-corner").evaluate(el => getComputedStyle(el).display), "none", "no decorative corner should cover the photo");
  assert.equal(await page.locator("#giftArt").evaluate(el => getComputedStyle(el, "::before").display), "none", "no blurred image overlay should sit over the photo");
  assert.ok(await page.locator("#paperChoices img").evaluateAll(imgs => imgs.every(img => getComputedStyle(img).objectFit === "contain")), "thumbnails must show the same full photo composition as the large preview");
  assert.ok(await page.locator("#giftPhoto").evaluate(img => img.getBoundingClientRect().width > 200), "main gift photograph must occupy the preview stage");
  assert.ok(await page.locator("#giftPhoto").evaluate(img => img.getAttribute("src").endsWith("/gift-05-treasure-chest.webp")), "large preview must follow the selected gift image");
  const imageChecks = await page.locator("#paperChoices img").evaluateAll(async imgs => {
    await Promise.all(imgs.map(img => img.decode().catch(() => null)));
    return imgs.map(img => ({
      src: img.currentSrc || img.src,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      ratio: img.naturalWidth / img.naturalHeight
    }));
  });
  assert.ok(imageChecks.every(img => img.naturalWidth >= 400), "all eight wrapping thumbnails must load with clear images");
  assert.ok(imageChecks.every(img => Math.abs(img.ratio - 1.5) < .015), "all eight wrapping thumbnails must use 3:2 landscape source images");
  assert.equal(await page.locator("#giftArt").evaluate(el => getComputedStyle(el).borderWidth), "0px", "large photo must have no frame border");
  assert.equal(await page.locator("#giftArt").evaluate(el => getComputedStyle(el).borderRadius), "0px", "large photo must have square, unobstructed edges");
  assert.equal(await page.locator("#preview").evaluate(el => getComputedStyle(el).borderWidth), "0px", "preview wrapper must not add a visible border");
  await page.screenshot({ path: out + "/gift-studio.png", fullPage: true });
  await page.locator("#seal").click();

  // Chapter 5: delivery animation must complete and unlock the final card.
  await page.locator("#deliver").click();
  assert.ok((await page.locator("#scene").getAttribute("class")).includes("launch"), "delivery scene must enter launch choreography");
  assert.equal(await page.locator("#sleigh").evaluate(el => getComputedStyle(el).animationName), "sleighGlideV42", "sleigh must use the smooth compositor-based flight path");
  const launchCenter = await page.locator("#giftDrop").evaluate(el => {
    const scene = document.querySelector("#scene").getBoundingClientRect();
    const gift = el.getBoundingClientRect();
    return Math.abs((gift.left + gift.width / 2) - (scene.left + scene.width / 2));
  });
  assert.ok(launchCenter < 3, "parachute gift must be horizontally centered in the scene");
  assert.ok(await page.locator("#flightStatus").isVisible(), "cinematic flight status must appear");
  assert.equal(await page.locator(".hero-gift-photo").getAttribute("src"), "/gift-hero.webp?v=20261207-v52", "homepage must use the uploaded photographic gift asset");
  assert.ok(await page.locator(".hero-gift-photo").evaluate(el => el.tagName.toLowerCase() === "img" && el.naturalWidth >= 300), "homepage gift photo must decode as a real decoded 320px premium image");
  await page.waitForFunction(() => document.querySelector("#giftDropImage")?.naturalWidth >= 140, null, { timeout: 8000 });
  assert.equal(await page.locator("#giftDropImage").getAttribute("src"), "/gift-arrival.webp?v=20261207-v52", "recipient animation must load the uploaded animated gift asset");
  assert.equal(await page.locator("#giftDrop").evaluate(el => getComputedStyle(el).animationName), "giftArrivalContainerV52", "gift must have a cinematic image-based descent animation");
  await page.screenshot({ path: out + "/delivery-flight.png", fullPage: true });
  await page.waitForFunction(() => document.querySelector("#deliver")?.textContent.includes("See your Christmas card"), null, { timeout: 15000 });
  assert.ok((await page.locator("#scene").getAttribute("class")).includes("arrival"), "delivery scene must reach the arrival state");
  assert.equal(await page.locator("#giftDrop").evaluate(el => getComputedStyle(el).opacity), "1", "delivered gift must remain visible after landing");
  assert.ok(await page.locator("#giftDropImage").evaluate(el => el.complete && el.naturalWidth >= 140), "delivered gift animation asset must remain loaded after landing");
  const arrivalCenter = await page.locator("#giftDrop").evaluate(el => {
    const scene = document.querySelector("#scene").getBoundingClientRect();
    const gift = el.getBoundingClientRect();
    return Math.abs((gift.left + gift.width / 2) - (scene.left + scene.width / 2));
  });
  assert.ok(arrivalCenter < 3, "landed gift must remain horizontally centered");
  assert.ok(await page.locator("#arrivalSparkles").evaluate(el => getComputedStyle(el).animationName === "sparkleArrivalV42"), "arrival must trigger a sparkle reveal");
  await page.screenshot({ path: out + "/delivery-arrival.png", fullPage: true });
  await page.locator("#deliver").click();

  // Chapter 6: final card must reuse the exact live-card composition and data.
  await page.locator("#s6.active").waitFor();
  assert.equal(await page.locator("#card .live-card-to").innerText(), "ALEX");
  assert.equal(await page.locator("#card .live-card-gift").innerText(), "A Wish Star");
  assert.equal(await page.locator("#card .live-card-style-name").innerText(), "VINTAGE TREASURE CHEST");
  assert.equal(await page.locator("#card #liveCardGiftPhoto").getAttribute("src"), "/gift-05-treasure-chest.webp", "final card must display the exact gift style selected earlier");
  assert.equal(await page.locator("#card .live-card-message").innerText(), "May your days be bright, warm, and full of little wonders.");
  assert.ok((await page.locator("#card").getAttribute("class")).includes("live-card-paper"));
  await page.locator("#card .live-card-gift-photo").evaluate(img => img.decode());
  await page.waitForTimeout(600);
  await page.screenshot({ path: out + "/final-card.png", fullPage: true });

  // Copy/share link must preserve the complete card on a fresh visit.
  await page.locator("#copylink").click();
  await page.waitForTimeout(300);
  const shareUrl = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(shareUrl.includes("?gift="), "copied URL must include the encoded gift state");
  const sharedPage = await context.newPage();
  await sharedPage.goto(shareUrl, { waitUntil: "domcontentloaded" });
  await sharedPage.locator("#s6.active").waitFor();
  assert.equal(await sharedPage.locator("#card .live-card-to").innerText(), "ALEX");
  assert.equal(await sharedPage.locator("#card .live-card-gift").innerText(), "A Wish Star");
  assert.equal(await sharedPage.locator("#card .live-card-style-name").innerText(), "VINTAGE TREASURE CHEST");
  assert.equal(await sharedPage.locator("#card #liveCardGiftPhoto").getAttribute("src"), "/gift-05-treasure-chest.webp", "shared card must preserve the selected gift style photo");
  assert.equal(await sharedPage.locator("#card .live-card-message").innerText(), "May your days be bright, warm, and full of little wonders.");
  await sharedPage.screenshot({ path: out + "/shared-card.png", fullPage: true });

  // Download must produce a non-empty PNG.
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#download").click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  const stat = await fs.stat(downloadPath);
  assert.ok(stat.size > 10000, "downloaded card PNG must be a non-empty high-resolution image");


  // Verify all eight gift styles on real recipient links and downloaded PNGs.
  const photoNames = ["CHRISTMAS STORYBOOK","DRAWER SURPRISE BOX","WINTER SNOW GLOBE","GINGERBREAD HOUSE","VINTAGE TREASURE CHEST","WINTER IVORY ROUND BOX","WOODLAND CHRISTMAS LANTERN","SANTA LETTERS MAILBOX"];
  const originalToken = new URL(shareUrl).searchParams.get("gift");
  const sharedState = JSON.parse(Buffer.from(originalToken,"base64url").toString("utf8"));
  for (const [index, [paper, file]] of Object.entries(photoFiles).entries()) {
    const target = new URL(base);
    target.searchParams.set("gift", Buffer.from(JSON.stringify({...sharedState,paper}),"utf8").toString("base64url"));
    await sharedPage.goto(target.toString(), {waitUntil:"domcontentloaded"});
    await sharedPage.locator("#s6.active").waitFor();
    const photo = sharedPage.locator("#card .live-card-gift-photo");
    assert.equal(await photo.getAttribute("src"),"/"+file);
    assert.equal(await sharedPage.locator("#card .live-card-style-name").innerText(),photoNames[index]);
    const info = await photo.evaluate(async img => {await img.decode();const r=img.getBoundingClientRect();return {w:img.naturalWidth,h:img.naturalHeight,ratio:r.width/r.height,fit:getComputedStyle(img).objectFit};});
    assert.equal(info.w,1536);
    assert.equal(info.h,1024);
    assert.ok(Math.abs(info.ratio-1.5)<.03,"card must display the complete 3:2 photo");
    assert.equal(info.fit,"contain");
    await sharedPage.evaluate(() => {
      window.__exportedGiftPhotos=[];
      const orig=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
        if(img instanceof HTMLImageElement) window.__exportedGiftPhotos.push(new URL(img.src).pathname);
        return orig.call(this,img,...args);
      };
    });
    const event=sharedPage.waitForEvent("download");
    await sharedPage.locator("#download").click();
    const downloaded=await event;
    const png=await fs.readFile(await downloaded.path());
    assert.equal(png.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16),1200);
    assert.equal(png.readUInt32BE(20),1500);
    assert.ok(png.length>10000);
    assert.ok((await sharedPage.evaluate(()=>window.__exportedGiftPhotos)).includes("/"+file),"PNG must draw the exact selected gift image");
    await sharedPage.locator("#copylink").click();
    const copied=await sharedPage.evaluate(()=>navigator.clipboard.readText());
    const restored=JSON.parse(Buffer.from(new URL(copied).searchParams.get("gift"),"base64url").toString("utf8"));
    assert.equal(restored.paper,paper,"copy link must preserve the gift style");
    console.log("Gift card, share and PNG verified:",file);
  }

  // Mobile layout smoke test.
  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(base, { waitUntil: "domcontentloaded" });
  await mobile.locator("#start").click();
  await mobile.locator('#s1 button[data-v="Christmas Elf"]').click();
  await mobile.locator("#next").click();
  await mobile.locator('#s2 button[data-v="Someone I Love"]').click();
  await mobile.locator("#name").fill("ALEX");
  await mobile.locator("#next").click();
  await mobile.locator('#s3 button[data-v="A Wish Star"]').click();
  await mobile.locator("#next").click();
  const mobileGridColumns = await mobile.locator("#paperChoices").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  assert.equal(mobileGridColumns, 2, "mobile wrapping options must use two columns");
  assert.equal(await mobile.locator("#s4 .live-card-template").isVisible(), false, "mobile customization must also hide the live card preview");
  const width = await mobile.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  assert.ok(width.scroll <= width.client + 2, "mobile gift customization must not overflow horizontally");
  assert.deepEqual(errors, [], "no uncaught JavaScript errors on the journey page");

  console.log(JSON.stringify({
    status: "passed",
    checks: ["homepage", "4 roles", "6 recipients", "6 gift types", "8 local 3:2 gift images", "selected gift photo on final card", "hidden live preview", "final card", "unobstructed 3:2 photo", "caption outside photo", "staged sleigh flight", "parachute gift descent", "sparkle landing", "final card", "share-link restore", "PNG download", "mobile overflow", "browser errors"],
    pngBytes: stat.size,
    shareUrl
  }, null, 2));
} finally {
  await browser.close();
}
