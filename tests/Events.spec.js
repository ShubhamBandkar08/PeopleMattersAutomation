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

    // test('TC_02: Verify Each Event Card Contains Date, Title, and Image', async ({ page }) => {

    //     test.setTimeout(150000);
    //     const eventPage = new EventPage(page);
    //     await eventPage.eventLink.click();
    //     await waitUntilPageStable(page, 120000) ;
    //     await expect(page).toHaveURL(/events/);

    //    await waitUntilPageStable(page, 120000) ;

    //     const EventYears = eventPage.eventyearField.locator("h3");
    //     const yearCount = await EventYears.count();

    //     let previousFirstEventTitle = null;

    //     for (let i = 0; i < yearCount; i++) {

    //         const year = EventYears.nth(i);
    //         const yearText = (await year.innerText()).trim();
    //         console.log(`\n📌 Selecting Year → ${yearText}`);

    //         await year.click();
    //         await waitUntilPageStable(page, 120000) ;

    //         // Wait for event cards
    //         await page.locator("[class='flex flex-col lg:flex-row gap-4']").first().waitFor();

    //         /** SCROLL UNTIL ALL EVENTS LOAD */
    //         let oldCount = 0;
    //         while (true) {
    //             const newCount = await eventPage.eventCards.count();
    //             if (oldCount === newCount) break;
    //             oldCount = newCount;
    //             await eventPage.eventCards.last().scrollIntoViewIfNeeded();
    //             await page.waitForTimeout(900);
    //         }

    //         const totalCards = await eventPage.eventCards.count();
    //         console.log(`✔ Total cards found = ${totalCards}`);

    //         /**  Validate UI Content For Each Card  */
    //         for (let j = 0; j < totalCards; j++) {

    //             const card = eventPage.eventCards.nth(j);

    //             const date = card.locator("h3");                        // date text
    //             const title = card.locator("h3, h2, a").first();        // event title
    //             const img = card.locator("img").nth(1);

    //             // ** Assertions **
    //             await expect(date).toBeVisible();
    //             await expect(title).toBeVisible();
    //             await expect(img).toBeVisible();

    //             // Validate image is **not broken**
    //             const imgStatus = await img.evaluate(e => e.complete && e.naturalHeight > 0);
    //             expect(imgStatus).toBeTruthy();

    //             console.log(`✔ Card ${j + 1} validated → Date + Title + Image OK`);
    //         }

    //         /** Validate year content actually changes when switching year */
    //         const newFirstTitle = await eventPage.eventCards.first().innerText();
    //         if (previousFirstEventTitle) expect(newFirstTitle).not.toBe(previousFirstEventTitle);
    //         previousFirstEventTitle = newFirstTitle;
    //     }
    // });


    test('TC_02: Verify Each Event Card Contains Date, Title, and Image', async ({ page }) => {

    test.setTimeout(180000); // 3 minutes

    const eventPage = new EventPage(page);

    // STEP 1: Open Events Page
    await eventPage.eventLink.click();

    // Wait until first event card appears (most reliable)
    await page.waitForSelector("[class='flex flex-col lg:flex-row gap-4']", { timeout: 120000 });

    // Verify URL
    await expect(page).toHaveURL(/events/);

    // Grab year list
    const EventYears = eventPage.eventyearField.locator("h3");
    const yearCount = await EventYears.count();

    let previousFirstEventTitle = null;

    for (let i = 0; i < yearCount; i++) {

        // STEP 2: Click Year
        const year = EventYears.nth(i);
        const yearText = (await year.innerText()).trim();
        console.log(`\n📌 Selecting Year → ${yearText}`);

        await year.click();

        // Wait until the event cards refresh for this year
        await page.waitForSelector("[class='flex flex-col lg:flex-row gap-4']", { timeout: 120000 });

        // STEP 3: Scroll until ALL cards load
        let oldCount = 0;
        while (true) {
            const newCount = await eventPage.eventCards.count();
            if (newCount === oldCount) break;

            oldCount = newCount;
            await eventPage.eventCards.last().scrollIntoViewIfNeeded();
            await page.waitForTimeout(400);
        }

        const totalCards = await eventPage.eventCards.count();
        console.log(`✔ Total cards found = ${totalCards}`);

        // STEP 4: Validate each card
        for (let j = 0; j < totalCards; j++) {
            const card = eventPage.eventCards.nth(j);

            const date = card.locator("h3");
            const title = card.locator("h3, h2, a").first();
            const img = card.locator("img").nth(1);

            await expect(date).toBeVisible({ timeout: 60000 });
            await expect(title).toBeVisible({ timeout: 60000 });
            await expect(img).toBeVisible({ timeout: 60000 });

            // Validate image is not broken
            const imgStatus = await img.evaluate(e => e.complete && e.naturalHeight > 0);
            expect(imgStatus).toBeTruthy();

            console.log(`✔ Card ${j + 1} validated → Date + Title + Image OK`);
        }

        // STEP 5: Verify year content actually changes
        const newFirstTitle = await eventPage.eventCards.first().innerText();
        if (previousFirstEventTitle) expect(newFirstTitle).not.toBe(previousFirstEventTitle);

        previousFirstEventTitle = newFirstTitle;
    }
});


    test('TC_03 :TC_03: Validate Event Card Navigation to Detail Page', async ({ page }) => {

        test.setTimeout(150000);
        const eventPage = new EventPage(page);
        await eventPage.eventLink.click();
        await page.waitForTimeout(10000);
        await expect(page).toHaveURL(/events/);

        await page.locator("[class='flex flex-col']").first().click();
        await page.waitForTimeout(6000);
        await page.locator("[class='items-center justify-center transition-all text-base rounded-md font-medium bg-inkBlack text-white whitespace-nowrap h-fit py-3 px-6 hidden md:block']").isVisible();
    });

    test('TC_04: Verify Event Detail Page Displays Correct Title and Image', async ({ page }) => {

        test.setTimeout(150000);
        const eventPage = new EventPage(page);
        await eventPage.eventLink.click();
        await page.waitForTimeout(10000);
        await expect(page).toHaveURL(/events/);


        await page.locator("[class='flex flex-col']").first().click();
        await page.waitForTimeout(6000);

        await expect(page.locator("[class='text-4xl font-bold text-gray-900']")).toBeVisible();

        const imagecontainer = page.locator("[class=' pt-6']");
        const img = imagecontainer.locator("img").first();
        await expect(img).toBeVisible();
        const imageAltText = await img.getAttribute('alt');
        console.log("Image alt text is:" + imageAltText);
        // 🔥 Image not broken validation
        const imageOK = await img.evaluate(e => e.complete && e.naturalHeight > 50);
        expect(imageOK).toBeTruthy(); // Fails if image broken




    })


    // test('TC_001 : Validate login',async ({ page }) => {
    //     await page.goto('https://nuvio-events.nuviotech.co/');
    //     await page.waitForTimeout(5000);
    //     await page.locator("[placeholder='Enter your username']").fill('superadmin');
    //     await page.locator("[id='password']").fill('Super@123');
    //     await page.locator("[type='submit']").click();


    // });
});