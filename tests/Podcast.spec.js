const { test, expect } = require('@playwright/test');
const { PodcastPage } = require('../pages/Podcast.page');
const { HomePage } = require('../pages/Homepage.js');

test.describe('Podcast Page', {}, () => {
  test.use({
    viewport: { width: 1280, height: 720 },
  });

  test.beforeEach(async ({ page, baseURL }) => {
    global.hp = new HomePage(page);
    await hp.open(baseURL);
    await page.waitForTimeout(10000);
    await hp.clickOnSkip();
    await page.waitForTimeout(6000);
  });
  test('TC_01: Verify Podcast Page Loads Successfully', async ({ page }) => {
    test.setTimeout(3000000);
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000);
    await expect(page).toHaveURL(/podcast/);
  });

  test('TC_02: Verify Podcast Intro Text and Image Are Visible', async ({ page }) => {
    test.setTimeout(3000000);
    const podcastPage = new PodcastPage(page);
    podcastPage.podcastLink.click()
    await page.waitForTimeout(10000);
    const podcastIntroText = page.locator("[class ='text-foreground text-base md:text-lg leading-relaxed']")
    await expect(podcastIntroText).toBeVisible();
    console.log(`'Podcast Intro Text:',${podcastIntroText.textContent()}`);

    const podcastIntroImage = page.locator("[class='relative w-64 h-64']")
    await expect(podcastIntroImage).toBeVisible();

  })

  test('TC_03: Verify Season Blocks Are Visible and Season Navigation Works', async ({ page }) => {
    test.setTimeout(300000);

    const podcastPage = new PodcastPage(page);


    // Open podcast page (default opens with Season 3 active)
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000);
    // Season blocks container
    const seasonBlocks = page.locator("[class='w-full md:w-1/4 pr-4 lg:border-r border-inkBlack/40 h-[90%] lg:block hidden']");
    await expect(seasonBlocks).toBeVisible();
    const podcastURL = page.url();
    console.log("Podcast Page URL is: " + podcastURL);

    await expect(podcastURL).toContain('/season-4-the-chro-worldview');
    await page.waitForTimeout(5000);
    //season 3 
    await page.getByRole('link', { name: 'Season 3: From Inspiration to' }).click();
    await page.waitForTimeout(4000)
    await expect(page).toHaveURL(/.*from-inspiration-to-action/);
    //season 2 navigation
    await page.getByRole('link', { name: 'Season 2: Kaleidoscope of' }).click();
     await page.waitForTimeout(5000);
    await expect(page).toHaveURL(/.*kaleidoscope-of-cultures/);

    //  Season 3 navigation

    await page.getByRole('link', { name: 'Season 1: The Art of the' }).click()
     await page.waitForTimeout(5000);
    await expect(page).toHaveURL(/.*the-art-of-the-possible/);

  });

  test('TC_04: Verify Episode Card Details Are Displayed for All Seasons', async ({ page }) => {
    test.setTimeout(3000000);
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000)
    //Checking Season 4 episode cards details
    await podcastPage.validateEpisodeCardStructure();

    await page.getByRole('link', { name: 'Season 3: From Inspiration to' }).click();
    await page.waitForTimeout(4000)
    await podcastPage.validateEpisodeCardStructure();

    //Checking Season 2 episode cards
    await page.getByRole('link', { name: 'Season 2: Kaleidoscope of' }).click();
    await page.waitForTimeout(4000)
    await podcastPage.validateEpisodeCardStructure()
    //Checking Season 2 episode cards details
    await page.getByRole('link', { name: 'Season 1: The Art of the' }).click()
    await page.waitForTimeout(4000)
    await podcastPage.validateEpisodeCardStructure()

  })

  test('TC_05: Validate each GO TO EPISODE button navigation from each card For All Seasons', async ({ page }) => {
    test.setTimeout(3000000);
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000);

    const episodeCards = page.locator("[class='border border-inactiveGray rounded-lg py-[23px] px-3 flex flex-col h-full transition-shadow hover:shadow-lg']");
    const cardCount = await episodeCards.count();

    for (let i = 0; i < cardCount; i++) {
      const card = episodeCards.nth(i);
      await card.scrollIntoViewIfNeeded();


      const EpisodeTitle = (await card.locator("h3").innerText()).trim();

      await page.waitForTimeout(2000);

      const GoToEpisode = card.locator("[class='text-gray-900 font-medium text-[10px] md:text-xs hover:text-orange-500 transition-colors']");
      await GoToEpisode.click();
      await page.waitForTimeout(2000);
      const EpisodePageTitle = (await page.locator("[class='text-4xl md:text-5xl font-medium text-gray-900 mb-6']").innerText()).trim();
      await page.waitForTimeout(2000);

      await expect(EpisodePageTitle).toBe(EpisodeTitle);

      await page.waitForTimeout(4000);
      await page.goBack();
      await page.waitForTimeout(4000);
    }
  });

  test('TC_06: Verify Podcast Detail Page Displays Correct Title and Image', async ({ page }) => {
    test.setTimeout(3000000);
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000);

    // 1️⃣ Pick first episode card
    const firstEpisodeCard = page
      .locator("[class='border border-inactiveGray rounded-lg py-[23px] px-3 flex flex-col h-full transition-shadow hover:shadow-lg']")
      .first();

    // 2️⃣ Capture card title
    const episodeTitle = (await firstEpisodeCard.locator('h3').innerText()).trim();

    // 3️⃣ Click "Go To Episode"
    await firstEpisodeCard
      .locator("[class='text-gray-900 font-medium text-[10px] md:text-xs hover:text-orange-500 transition-colors']")
      .click();

   await page.waitForTimeout(10000);

    // 4️⃣ Validate Podcast Detail Page Title
    const detailPageTitle = page.locator("h1.text-4xl.md\\:text-5xl.font-medium.text-gray-900.mb-6");
    await expect(detailPageTitle).toBeVisible();

    const detailTitle = (await detailPageTitle.innerText()).trim();

    console.log("Card Title:  ", episodeTitle);
    console.log("Detail Page:", detailTitle);

    await expect(detailPageTitle).toContainText(episodeTitle);

    // 5️⃣ Validate Episode Image is Visible
    const podcastDetailImage = page.locator("[class='relative w-full h-96 mb-8'] img");
    await expect(podcastDetailImage).toBeVisible();

  });

  test('TC_07: Verify Podcast Spotify player is visible on podcast detail page', async ({ page }) => {
    test.setTimeout(60000);
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(10000);

    // 1️⃣ Pick first episode card
    const firstEpisodeCard = page
      .locator("[class='border border-inactiveGray rounded-lg py-[23px] px-3 flex flex-col h-full transition-shadow hover:shadow-lg']")
      .first();

    // 2️⃣ Capture card title
    const episodeTitle = (await firstEpisodeCard.locator('h3').innerText()).trim();

    // 3️⃣ Click "Go To Episode"
    await firstEpisodeCard
      .locator("[class='text-gray-900 font-medium text-[10px] md:text-xs hover:text-orange-500 transition-colors']")
      .click();

    await page.waitForTimeout(10000);

    // 4️⃣ Validate Podcast Detail Page Title
    const detailPageTitle = page.locator("h1.text-4xl.md\\:text-5xl.font-medium.text-gray-900.mb-6");
    await expect(detailPageTitle).toBeVisible();
    const PodcastPlayer = page.locator('section iframe').contentFrame().locator('div').nth(3);
    await expect(PodcastPlayer).toBeVisible();


  })

  test('TC_08 : Validate social media share icons are visible on podcast  page.', async ({ page, context, request }) => {
    test.setTimeout(150000); 
    const podcastPage = new PodcastPage(page);
    await podcastPage.podcastLink.click();
    await page.waitForTimeout(20000);

    // 1️⃣ Pick first episode card
    const firstEpisodeCard = page
      .locator("[class='border border-inactiveGray rounded-lg py-[23px] px-3 flex flex-col h-full transition-shadow hover:shadow-lg']")
      .first();

    // 2️⃣ Capture card title
    const episodeTitle = (await firstEpisodeCard.locator('h3').innerText()).trim();

    // 3️⃣ Click "Go To Episode"
    await firstEpisodeCard
      .locator("[class='text-gray-900 font-medium text-[10px] md:text-xs hover:text-orange-500 transition-colors']")
      .click();
    await page.waitForTimeout(10000);

    // 4️⃣ Validate Podcast Detail Page Title
    const detailPageTitle = page.locator("h1.text-4xl.md\\:text-5xl.font-medium.text-gray-900.mb-6");
    await expect(detailPageTitle).toBeVisible();
    await expect(page.getByRole('button', { name: 'Share on Facebook' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Share on LinkedIn' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Share on Twitter' })).toBeVisible();
  });

});