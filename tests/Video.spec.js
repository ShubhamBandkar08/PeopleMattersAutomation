const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/Homepage.js');
//const { TechnologyPage } = require('../pages/technologypage.page');
const { VideoPage } = require('../pages/videopage.page');

test.describe('Video Page', () => {
    test.use({
        viewport: { width: 1280, height: 720 },
    });

    test.beforeEach(async ({ page, baseURL }) => {
        global.hp = new HomePage(page);
        await hp.open(baseURL);
        await page.waitForTimeout(10000);
        await hp.clickOnSkip();
        await page.waitForTimeout(3000);
    });

    test('TC_01 : Validate Video Page Loads Successfully', async ({ page }) => {
         test.setTimeout(80000);
        const videoobj = new VideoPage(page);
        await videoobj.videoPageLink.click();
        await page.waitForTimeout(10000);
        await expect(page).toHaveURL(/videos/);
        await page.waitForTimeout(10000);
        const videoTitle = await page.locator("[class='text-left text-5xl md:text-6xl text-foreground font-bold mb-4']");
        await expect(videoTitle).toBeVisible();
    });


    test('TC_02 : Validate video page title and description is displayed ', async ({ page }) => {
        test.setTimeout(80000);
        const videoobj = new VideoPage(page);
        await page.waitForTimeout(10000);
        await videoobj.videoPageLink.click();
        await page.waitForTimeout(6000);
        await page.locator("[class='text-4xl md:text-5xl text-foreground font-bold mb-4']").isVisible();
        await page.locator("[class='text-foreground text-left mb-8 max-w-7xl mx-auto w-full xl:px-0 sm:px-6 lg:px-8 px-4']").isVisible();
    })

    test('TC_03 : Validate All Video Articles Show Play Icon on Thumbnails ', async ({ page }) => {
        test.setTimeout(8000000);
        const videoobj = new VideoPage(page);
        await videoobj.videoPageLink.click();
        await page.waitForTimeout(6000);
        //Feature section 
        const videoPageSection = await page.locator("[class='flex flex-col gap-y-10 lg:gap-y-16 relative w-full']");
        const playIcon = videoPageSection.locator('svg');
        const playIconCount = await playIcon.count();
        console.log("Play icon count is: " + playIconCount);
        for (let i = 0; i < playIconCount; i++) {
            await expect(playIcon.nth(i)).toBeVisible();
        }
        //[stroke-linecap="round"]

    });

    test("TC_04 : Validate Footer Section Is Displayed on Video Page", async ({ page }) => {
         test.setTimeout(80000);
        const videoobj = new VideoPage(page);
        await videoobj.videoPageLink.click();
        await page.waitForTimeout(6000);
        const footer = page.locator('footer');
        await expect(footer).toBeVisible();
        const footerPMLogo = footer.locator("[class='mx-auto']");
        await expect(footerPMLogo).toBeVisible();
    })

    // test("TC_06 : Validate video page all article are video articles", async ({ page }) => {
    //     test.setTimeout(8000000);
    //     const videoobj = new VideoPage(page);
    //     await videoobj.videoPageLink.click();
    //     await page.waitForTimeout(6000);
    //     const videoPageSection = await page.locator("[class='flex flex-col gap-y-10 lg:gap-y-16 relative w-full']");
    //     const articles = videoPageSection.locator('h3');
    //     const articlesCount = await articles.count();
    //     // console.log("Articles count is: " + articlesCount); 
    //     for (let i = 0; i < articlesCount; i++) {
    //         const articleTitle = await articles.nth(i).innerText();
    //         console.log(`Clicking on article: ${articleTitle}`);
    //         await Promise.all([
    //             articles.nth(i).click(),
    //             page.waitForLoadState('networkidle') // Wait for the page to load after clicking
    //         ]);
    //         await expect(page).toHaveURL(/video/);
    //         await page.waitForTimeout(6000);
    //         await page.goBack();
    //         await page.waitForTimeout(6000);


    //     }

    // })

    test("TC_05 : Validate Video Detail Page Loads with Title and Video Player Visible", async ({ page }) => {
        test.setTimeout(80000);

        const videoobj = new VideoPage(page);
        await page.waitForTimeout(6000);
        await videoobj.videoPageLink.click();
         await page.waitForTimeout(10000); // remove static wait

        const videoPageSectionTitile = page.locator(
            "body > div:nth-child(2) > main:nth-child(4) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > section:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(2) > h3:nth-child(1)"
        );

        await Promise.all([
            videoPageSectionTitile.click(),
          await page.waitForTimeout(10000)
        ]);

        // FIXED — Locator is stored, and wait added separately
        const videoDetailTitle = page.locator("[itemprop$='headline']");
        await page.waitForTimeout(5000);
        await videoDetailTitle.waitFor({ state: "visible" });
        await expect(videoDetailTitle).toBeVisible();

        console.log("Video Detail Title:", await videoDetailTitle.innerText());

        const videoPlayer = page.locator(".react-player__preview");
        await page.waitForTimeout(5000);
        await expect(videoPlayer).toBeVisible();

    });

});