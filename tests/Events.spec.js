const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/Homepage.js');
const { EventPage } = require('../pages/Event.page');
const { url } = require('inspector');
test.describe('Event Page', () => {

    test.beforeEach(async ({ page, baseURL }) => {
        global.hp = new HomePage(page);
        await hp.open(baseURL);
        await page.waitForTimeout(10000);
        await hp.clickOnSkip();
        await page.waitForTimeout(10000);
    });

    test('TC_01: Verify Events Page Loads Successfully', async ({ page }) => {
         test.setTimeout(180000)
        const eventPage = new EventPage(page);
        await eventPage.eventLink.click();
        await page.waitForTimeout(10000);
        await expect(page).toHaveURL(/events/);
    });


     test('TC_02: Verify Each Event Card Contains Date, Title, and Valid Images', async ({ page }) => {

    test.setTimeout(180000);
    const eventPage = new EventPage(page);

    // STEP 1: Open Events Page
    await eventPage.eventLink.click();
    await expect(page).toHaveURL(/events/);

    const years = eventPage.eventyearField.locator("h3");
    const yearCount = await years.count();

    let atLeastOneYearValidated = false;

    for (let i = 0; i < yearCount; i++) {

        const year = years.nth(i);
        const yearText = (await year.innerText()).trim();
        console.log(`\n📌 Selecting Year → ${yearText}`);

        await year.click();
        await page.waitForTimeout(7000);

        // STEP 2: Skip year if no events
        const noEventsMsg = page.locator(
            "text=No events available at this time."
        );

        if (await noEventsMsg.isVisible()) {
            console.log(`⚠ No events in ${yearText}, skipping`);
            continue;
        }

        // STEP 3: Wait for event cards
        await page.waitForSelector(
            "[class='flex flex-col lg:flex-row gap-4']",
            { timeout: 60000 }
        );

        // STEP 4: Load all cards (scroll)
        let oldCount = 0;
        while (true) {
            const newCount = await eventPage.eventCards.count();
            if (newCount === oldCount) break;

            oldCount = newCount;
            await eventPage.eventCards.last().scrollIntoViewIfNeeded();
            await page.waitForTimeout(400);
        }

        const totalCards = await eventPage.eventCards.count();
        expect(totalCards).toBeGreaterThan(0);

        console.log(`✔ ${totalCards} events found for ${yearText}`);

        // STEP 5: Validate each event card
        for (let j = 0; j < totalCards; j++) {

            const card = eventPage.eventCards.nth(j);

            // Date & Title validation
            await expect(card.locator("h3").first()).toBeVisible();
            await expect(card.locator("h2, h3, a").first()).toBeVisible();

            // Image validation (STRICT)
            const images = card.locator("img");
            const imgCount = await images.count();
            expect(imgCount).toBeGreaterThan(0);

            for (let k = 0; k < imgCount; k++) {
                const image = images.nth(k);

                const isValid = await image.evaluate(
                    (img) =>
                        img.complete &&
                        img.naturalHeight > 0 &&
                        img.naturalWidth > 0
                );

                if (!isValid) {
                    const src = await image.getAttribute("src");
                    console.error(`❌ Broken image found: ${src}`);
                }

                expect(isValid).toBeTruthy(); // ❌ FAILS test if broken
            }

            console.log(`✔ Card ${j + 1} validated for year ${yearText}`);
        }

        atLeastOneYearValidated = true;
    }

    // STEP 6: Safety assertion
    expect(atLeastOneYearValidated).toBeTruthy();
});


test('TC_03: Validate Event Card Navigation to Detail Page (Skip Empty Years)', async ({ page }) => {

    test.setTimeout(150000);
    const eventPage = new EventPage(page);

    // STEP 1: Open Events Page
    await eventPage.eventLink.click();
    await expect(page).toHaveURL(/events/);

    const years = eventPage.eventyearField.locator("h3");
    const yearCount = await years.count();

    let navigationValidated = false;

    for (let i = 0; i < yearCount; i++) {

        const year = years.nth(i);
        const yearText = (await year.innerText()).trim();
        console.log(`\n📌 Selecting Year → ${yearText}`);

        await year.click();
        await page.waitForTimeout(2000);

        // STEP 2: Skip if no events
        const noEventsMsg = page.locator(
            "text=No events available at this time."
        );

        if (await noEventsMsg.isVisible()) {
            console.log(`⚠ No events in ${yearText}, skipping`);
            continue;
        }

        // STEP 3: Wait for event cards
        await page.waitForSelector(
            "[class='flex flex-col lg:flex-row gap-4']",
            { timeout: 60000 }
        );

        // STEP 4: Click first event card
        const firstCard = eventPage.eventCards.first();
        await expect(firstCard).toBeVisible();

        await firstCard.click();

        // STEP 5: Validate detail page opened
        const ctaButton = page.locator(
            "[class*='bg-inkBlack'][class*='text-white']"
        );

        await expect(ctaButton).toBeVisible({ timeout: 60000 });

        console.log(`✔ Navigation validated for year ${yearText}`);

        navigationValidated = true;

        // STEP 6: Go back to Events page for next year
        await page.goBack();
        await page.waitForTimeout(3000);
    }

    // STEP 7: Final safety assertion
    expect(navigationValidated).toBeTruthy();
});

    // test('TC_04: Verify Event Detail Page Displays Correct Title and Image', async ({ page }) => {

    //     test.setTimeout(150000);
    //     const eventPage = new EventPage(page);
    //     await eventPage.eventLink.click();
    //     await page.waitForTimeout(10000);
    //     await expect(page).toHaveURL(/events/);


    //     await page.locator("[class='flex flex-col']").first().click();
    //     await page.waitForTimeout(6000);

    //     await expect(page.locator("[class='text-4xl font-bold text-gray-900']")).toBeVisible();

    //     const imagecontainer = page.locator("[class=' pt-6']");
    //     const img = imagecontainer.locator("img").first();
    //     await expect(img).toBeVisible();
    //     const imageAltText = await img.getAttribute('alt');
    //     console.log("Image alt text is:" + imageAltText);
    //     // 🔥 Image not broken validation
    //     const imageOK = await img.evaluate(e => e.complete && e.naturalHeight > 50);
    //     expect(imageOK).toBeTruthy(); // Fails if image broken




    // })


    // test('TC_001 : Validate login',async ({ page }) => {
    //     await page.goto('https://nuvio-events.nuviotech.co/');
    //     await page.waitForTimeout(5000);
    //     await page.locator("[placeholder='Enter your username']").fill('superadmin');
    //     await page.locator("[id='password']").fill('Super@123');
    //     await page.locator("[type='submit']").click();


    // });



    test("TC_04: Verify Event Detail Page Displays Title and Event Image", async ({ page }) => {

    test.setTimeout(150000);
    const eventPage = new EventPage(page);

    // STEP 1: Open Events page
    await eventPage.eventLink.click();
    await expect(page).toHaveURL(/\/events/);

    // STEP 2: Select FIRST year only
    const years = page.locator("h3");
    const yearCount = await years.count();
    expect(yearCount).toBeGreaterThan(0);

    const firstYear = years.first();
    const yearText = (await firstYear.innerText()).trim();
    console.log(`📅 Selected year: ${yearText}`);

    await firstYear.click();
    await page.waitForTimeout(3000);

    // STEP 3: If no events → STOP test (do NOT move to next year)
    const noEventsMsg = page.locator("text=No events available at this time.");

    if (await noEventsMsg.isVisible()) {
        console.log(`⚠ No events found for year ${yearText}`);
        test.skip();
    }

    // STEP 4: Wait for event cards
    const eventCards = page.locator("[class='flex flex-col lg:flex-row gap-4']");
    await expect(eventCards.first()).toBeVisible({ timeout: 60000 });

    // STEP 5: Open first event
    await eventCards.first().scrollIntoViewIfNeeded();
    await Promise.all([
        page.waitForURL(/\/event\//),
        eventCards.first().click()
    ]);

    // STEP 6: Verify Event Title
    const eventTitle = page.locator("h1").first();
    await expect(eventTitle).toBeVisible();

    const titleText = (await eventTitle.innerText()).trim();
    expect(titleText.length).toBeGreaterThan(3);
    console.log(`📝 Event title: ${titleText}`);

    // STEP 7: Verify EVENT IMAGE (not logo)
    // Pick first image after the title
    const eventImage = eventTitle.locator("xpath=following::img[1]");

    await expect(eventImage).toBeVisible();

    const imgSrc = await eventImage.getAttribute("src");
    expect(imgSrc).toBeTruthy();

    console.log("✔ TC_04 passed: Event detail page validated");
});













});