
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/Homepage.js');
const { ResearchPage } = require('../pages/research.page');

test.describe('Research Page', () => {
    test.use({
        viewport: { width: 1280, height: 720 },
    });

    test.beforeEach(async ({ page, baseURL }) => {
        global.hp = new HomePage(page);
        await hp.open(baseURL);
        await page.waitForTimeout(10000);
        await hp.clickOnSkip();
        await page.waitForTimeout(10000);
    });

    test('TC_01: Verify Research Page Loads Successfully', async ({ page }) => {
        test.setTimeout(150000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        // await hp.clickOnSkip();
        await expect(page).toHaveURL(/research/);
    });

    test('TC_02: Verify All Section Labels Are Visible on Research Page', async ({ page }) => {
        test.setTimeout(150000);    
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        const labelCount = await research.sectionLabels.count();
        console.log(`Total section labels found: ${labelCount}`);
        for (let i = 0; i < labelCount; i++) {
            const label = research.sectionLabels.nth(i);
            await expect(label).toBeVisible();
            const labelText = (await label.innerText()).trim();
            console.log(`Section Label ${i + 1}: ${labelText}`);
        }
    })
    //class='flex flex-col gap-y-10 lg:gap-y-16 relative w-full'
    test('TC_03: Verify All Research Articles Navigate Correctly to Detail Pages', async ({ page }) => {
        test.setTimeout(600000);

        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        const peoplemattersSection = page.locator("[class='flex flex-col gap-y-10 lg:gap-y-16 relative w-full']");
        const peoplemattersSectionArticles = await peoplemattersSection.locator("h3").count()

        for (let i = 0; i < peoplemattersSectionArticles; i++) {
            const article = peoplemattersSection.locator("h3").nth(i);
            const articleTitle = (await article.innerText()).trim();
            // console.log(`Navigating to article: ${articleTitle}`);
            await article.click();
            await expect(page.locator("h1")).toHaveText(articleTitle, { timeout: 15000 });

            const reseachDetailPageTitle = (await (await page.locator("h1")).innerText()).trim();
            await expect(reseachDetailPageTitle).toBe(articleTitle);

            await page.goBack();
            await page.waitForTimeout(5000);
        }

    })




    // Research Article Detail Page Test Cases

    test('TC_04: Verify Article Headline and Cover Image Are Visible on Research Detail Page', async ({ page }) => {
        test.setTimeout(600000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        await page.locator("[class='text-2xl lg:text-4xl font-normal mb-2.5']").first().click();
        await page.waitForTimeout(6000);
        const headline = page.locator('h1');
        await expect(headline).toBeVisible({ timeout: 15000 });
        const articleImage = page.locator("[alt='Article cover image']");
        await expect(articleImage).toBeVisible();
    });

    test('TC_05: Verify Author Name and Author Image Are Visible on Research Detail Page ', async ({ page }) => {
        test.setTimeout(600000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);

        page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
        await page.waitForTimeout(10000);
        const AuthorName = page.locator("[class='whitespace-nowrap']")
        await AuthorName.isVisible();
        const authandImgSec = page.locator("[class='flex items-center space-x-3']");
        const authorImage = authandImgSec.locator("[class='object-contain']")
        await authorImage.isVisible();

    })

    test('TC_06: Verify Publish Date Is Visible on Research Detail Page', async ({ page }) => {
        test.setTimeout(600000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        
        page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
        await page.waitForTimeout(10000);
        // Publish date
        await expect(page.locator('time').first(    )).toBeVisible();
    })

    test('TC_08: Verify WhatsApp “Join Us” Button Opens WhatsApp Page', async ({ page }) => {
        test.setTimeout(600000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
        await page.waitForTimeout(10000);
        const whatsappBtn = page.getByRole('link', { name: 'Join Us', exact: true });
        await expect(whatsappBtn).toBeVisible();
        const [newPage] = await Promise.all([
            page.waitForEvent('popup'),
            whatsappBtn.click()
        ]);
        await expect(newPage).toHaveURL(/whatsapp/);
    })

    test('TC_09: Verify “Follow Us on Google News” Button Opens Correct Page', async ({ page }) => {
        test.setTimeout(600000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
        await page.waitForTimeout(6000);
        const followUSBtn = page.getByRole('main').getByRole('link', { name: 'Google News' })
        await expect(followUSBtn).toBeVisible();
        const [newPage] = await Promise.all([
            page.waitForEvent('popup'),
            followUSBtn.click()
        ]);
        await page.waitForTimeout(10000);
        await expect(newPage).toHaveURL(/publications/);
    })

    // test('TC_10: Verify Social Share Icons Open Correct Platforms (Facebook, LinkedIn, X)', async ({ page }) => {
    //     test.setTimeout(100000);
    //     const research = new ResearchPage(page);
    //     await research.researchlink.click();
    //     await page.waitForTimeout(10000);
    //     page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
    //     await page.waitForTimeout(10000);

    //     const socialShares = [
    //         { name: 'Facebook', locator: 'button[title="Share on Facebook"]', urlPattern: /facebook/ },
    //         { name: 'LinkedIn', locator: 'button[title="Share on LinkedIn"]', urlPattern: /linkedin/ },
    //         { name: 'X', locator: 'button[title="Share on Twitter"]', urlPattern: /x.com/ }
    //     ];

    //     for (const share of socialShares) {
    //         const [newPage] = await Promise.all([
    //             page.waitForEvent('popup'),
    //             page.locator(share.locator).click()
    //         ]);
    //         await page.waitForTimeout(10000);
    //         await expect(newPage).toHaveURL(share.urlPattern);
    //         console.log(`✅ ${share.name} share opened: ${await newPage.url()}`);
    //         await newPage.close(); // close popup after validation
    //     }
    // });

//  test('TC_10: Verify Social Share Icons Open in New Tab', async ({ page }) => {
//   test.setTimeout(60000);

//   const research = new ResearchPage(page);

//   await research.researchlink.click();
//     await page.waitForTimeout(10000);
//   await page.waitForURL(/research/);


//   await page
//     .locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']")
//     .first()
//     .click();

//   await page.waitForLoadState('domcontentloaded');

//   const socialShares = [
//     { name: 'Facebook', locator: 'button[title="Share on Facebook"]' },
//     { name: 'LinkedIn', locator: 'button[title="Share on LinkedIn"]' },
//     { name: 'X', locator: 'button[title="Share on Twitter"]' }
//   ];

//   for (const share of socialShares) {
//     const popup = await Promise.race([
//       page.waitForEvent('popup'),
//       page.locator(share.locator).click().then(() => null)
//     ]);
//     await page.waitForTimeout(10000);
//     if (!popup) {
//       throw new Error(`❌ ${share.name}: Did NOT open in a new tab`);
//     }

//     console.log(`✅ ${share.name}: opened in new tab`);
//     await popup.close();
//   }
// });


    test("TC_11: Verify Topics Section Tags Navigate to Correct Topic Pages", async ({ page }) => {
        test.setTimeout(160000);
        const research = new ResearchPage(page);
        await research.researchlink.click();
        await page.waitForTimeout(10000);
        page.locator("[class='relative w-full mb-4 overflow-hidden rounded aspect-video']").first().click();
        await page.waitForTimeout(6000);

        const topicsSection = page.locator("[class='flex items-center gap-5 flex-wrap mb-12']")
        const topicTags = topicsSection.locator("a");
        const tagCount = await topicTags.count();
        console.log(`Total topic tags found: ${tagCount}`);
        for (let i = 0; i < tagCount; i++) {
            const tag = topicTags.nth(i);
            const tagText = (await tag.innerText()).trim();

            console.log(`Navigating to topic tag: ${tagText}`);
            await tag.click();
            await page.waitForTimeout(10000);

            const tagPageTitle = page.locator("[class='text-5xl md:text-7xl font-medium capitalize mb-8 md:mb-16']");
            const actualTitle = (await tagPageTitle.innerText()).trim();

            // Clean both texts (remove leading # and trailing .)
            const cleanedTagText = tagText.replace(/^#/, "").replace(/\.$/, "").trim();
            const cleanedTitle = actualTitle.replace(/^#/, "").replace(/\.$/, "").trim();

            console.log(`Comparing Tag: "${cleanedTagText}" with Title: "${cleanedTitle}"`);

            // Assert after cleaning
            await expect(tagPageTitle).toContainText(cleanedTagText, { timeout: 15000 });
            await page.waitForTimeout(5000);
            await page.goBack();
            await page.waitForTimeout(5000);
        }


    });

});
