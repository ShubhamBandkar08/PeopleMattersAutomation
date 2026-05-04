const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/Homepage.js');
const { url } = require('inspector');
const { page } = require('pdfkit');

test.describe('Home Page', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    global.hp = new HomePage(page);

    await hp.open(baseURL);  // now safe
    await page.waitForTimeout(12000);
    await hp.clickOnSkip();
    await page.waitForTimeout(7000);

  });

  test('TC_01 : Verify Home Page Title is Displayed', async ({ page }) => {
    test.setTimeout(60000);
    await page.waitForTimeout(10000);
    expect(await page.title()).not.toBe("");
  });

  test('TC-02 : Verify Logo is visible & clickable', async ({ page, baseURL }) => {
    test.setTimeout(60000);
    await expect(hp.logo).toBeVisible();
    await page.waitForTimeout(5000);

    await page.getByRole('link', { name: 'Strategy' }).first().click();
    await page.waitForTimeout(5000);
    const currentUrl = page.url();
    console.log("Current URL:", currentUrl);
    await page.waitForTimeout(5000);
    await hp.logo.click();
    await expect(page).toHaveURL(baseURL);

    const currentUrl2 = page.url().replace(/\/$/, '');
    expect(currentUrl2).toBe(baseURL);
    console.log("Logo clicked successfully, navigated back to Home Page:", currentUrl2);


    // //   const currentUrl2 = page.url().replace(/\/$/, '');
    // console.log("Navigated back to Home Page:", currentUrl2);
    // console.log("Base URL:", baseURL);
    // expect(currentUrl2).toEqual(baseURL);
    // console.log("Logo clicked successfully");

  });

  test('TC_03 : Verify Home Page Returns 200 Status Code', async ({ page, baseURL }) => {
    test.setTimeout(60000);
    const res = await page.request.get(baseURL);
    expect(res.status()).toBe(200);
  });

  test('TC_04 : Verify AMP Version Exists for Article Page', async ({ page }) => {
    test.setTimeout(60000);
    await hp.firstarticle.click();
    await page.waitForTimeout(10000);
    const currentURL = page.url();
    const u = new URL(currentURL);
    const ampURL = `${u.origin}/amp${u.pathname}${u.search}${u.hash}`;
    const res = await page.request.get(ampURL);
     await page.waitForTimeout(5000);
    expect(res.status()).toBe(200);

  });

  test('TC_05 : Verify robots.txt file is Accessible & Configured Properly', async ({ baseURL, page }) => {
    test.setTimeout(60000);
    const response = await page.request.get(`${baseURL}/robots.txt`);
    expect(response.status()).toBe(200);

    const body = await response.text();

    // Basic Validation
    expect(body.length).toBeGreaterThan(20);

    // Verify Key Sections Exist
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
  });

 test('TC_06 : Verify sitemap.xml is Accessible and Contains Valid XML Data', async ({ request, baseURL }) => {
  test.setTimeout(60000);

  const response = await request.get(`${baseURL}/sitemap.xml`);
  expect(response.status()).toBe(200);

  const responseText = await response.text();

  // Normalize for safety
  const isSitemapIndex = responseText.includes('<sitemapindex');

  if (isSitemapIndex) {
    // Sitemap Index validation
    expect(responseText).toContain('<sitemap>');
    expect(responseText).toContain('<loc>');
    expect(responseText).toContain('<lastmod>');
  } else {
    // URL Set sitemap validation
    expect(responseText).toContain('<url>');
    expect(responseText).toContain('<loc>');
    expect(responseText).toContain('<changefreq>');
  }
});


  //  test('TC_07 : Verify Search Functionality Displays Results', async ({ page }) => {
  //   test.setTimeout(120000);
  //   const category = "Appointments";
  //   await page.getByRole('img', { name: 'Search' }).first().click();
  //   await page.waitForTimeout(5000);
  //   await page.locator("[placeholder='Search...']").fill(category);
  //   await page.waitForTimeout(5000);
  //   await page.keyboard.press('Enter');
  //   await page.waitForTimeout(10000);

  //   const results = page.locator('.flex.flex-col.sm\\:flex-row').first();
  //   await expect(results).toBeVisible();

  //   const firstResultCategory = results.getByText(category).first();
  //   await expect(firstResultCategory).toBeVisible();
  //   await expect(firstResultCategory).toHaveText(category);
  // });

  test('TC_08 : Verify All Category Pages Return HTTP Status 200', async ({ request, baseURL, page }) => {
    test.setTimeout(180000);
    const links = await page.$$("[class='flex pb-8 justify-between'] .text-sm.font-medium.text-background");
    const urls = [];

    for (const link of links) {
      const href = await link.getAttribute("href");
      if (href) urls.push(href.includes("http") ? href : `${baseURL}${href}`);
    }

    console.log("\n🔍 Checking", urls.length, "category URLs...\n");

    for (const url of urls) {
      const res = await request.get(url);

      if (res.status() === 200) {
        console.log(`✅ ${url} → 200 OK`);
      } else {
        console.log(`❌ ${url} → Returned ${res.status()}`);
      }

      expect(res.status()).toBe(200);
    }
  });

  test('TC_09 : Validate Social Media Footer Links are Working', async ({ page }) => {
    // Use a class that represents the Home Page interactions
    test.setTimeout(150000);
    const hp = new HomePage(page);
    await hp.footerSociaLinkBlock.scrollIntoViewIfNeeded();
    await page.waitForTimeout(5000);
    const SocialMediaIcons = page.getByRole('link', { name: 'Twitter' });
    // await SocialMediaIcons.scrollIntoViewIfNeeded();
    await page.waitForTimeout(10000);
    await expect(SocialMediaIcons).toBeVisible();

    await hp.validateSocialMediaLinks();
  });

  test('TC_10 : Validate Footer Menu Links Return 200 Status Code', async ({ page, context, request }) => {
    test.setTimeout(120000);

    // Locate Footer Section
    const footerLinks = page.locator("[class='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-8']");
    await expect(footerLinks).toBeVisible();

    const links = footerLinks.locator("li a");
    const linkCount = await links.count();
    console.log(`\n🔍 Total Footer Links Found: ${linkCount}\n`);

    // Extract links first (so navigation doesn't break DOM)
    const urls = [];

    for (let i = 0; i < linkCount; i++) {
      const href = await links.nth(i).getAttribute('href');
      if (href && href !== "#") {
        const finalURL = href.startsWith('http') ? href : `${page.url().replace(/\/$/, '')}${href}`;
        urls.push(finalURL);
        console.log(`📌 URL Collected: ${finalURL}`);
      }
    }

    console.log(`\n🚀 Starting Status Check for ${urls.length} Footer URLs...\n`);

    // Validate status code of each link
    for (const url of urls) {
      const response = await request.get(url);

      if (response.status() === 200) {
        console.log(`✅ ${url} → 200 OK`);
      } else {
        console.log(`❌ ${url} → Returned ${response.status()}`);
      }

      expect(response.status()).toBe(200);
    }
  });

  test('TC_11 : Validate "View All" Button Navigates to Business Outreach Page (Status 200)', async ({ page }, testInfo) => {
    // run only for IND and SEA projects

    test.setTimeout(60000);
    const allowed = ['IND-Chrome', 'SEA-Chrome'];
    test.skip(!allowed.includes(testInfo.project.name), 'Run only on IND-Chrome and SEA-Chrome');

    const viewAllButton = page.locator("[class='bg-black px-16 uppercase text-sm text-white py-3 rounded-[4px]']").first();
    await expect(viewAllButton).toBeVisible();
    await viewAllButton.click();
    await page.waitForTimeout(5000);
    const currentURL = page.url();
    const response = await page.request.get(currentURL);
    expect(response.status()).toBe(200);
    console.log(response.status(), 'status code for', currentURL);

    expect(currentURL).toContain('/brand-reachout');
  });

  test('TC_12 : Verify Article Page Loads Successfully with HTTP 200.', async ({ page, request }) => {

    test.setTimeout(400000);  // Increased timeout to avoid failure

    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();

    await page.waitForTimeout(4000);
    const articleTitle = await firstArticle.innerText();
    console.log("Opening article:", articleTitle);

    await Promise.all([
      firstArticle.click(),
      page.waitForTimeout(10000),
    ]);

    const articleHeader = page.locator("h1, [itemprop='headline']");
    await articleHeader.waitFor({ state: "visible", timeout: 20000 });

    const currentURL = page.url();
    console.log("Navigated URL:", currentURL);

    const response = await request.get(currentURL);
    expect(response.status()).toBe(200);

    console.log("Status code:", response.status(), "for", currentURL);
  });



  test('TC_13 : Verify Article Page Title is Displayed.', async ({ page, context, request }) => {
    test.setTimeout(150000);
    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    await firstArticle.click();
    await page.waitForTimeout(10000);
    const h1Title = page.locator('h1');
    await expect(h1Title).toBeVisible();

  });

  test('TC_14 : Verify Author Name is Visible and Clickable.', async ({ page, context, request }) => {

    test.setTimeout(150000);
    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    await firstArticle.click();
    await page.waitForTimeout(10000);
    const authorName = await page.locator(".font-normal.text-base.capitalize");
    await expect(authorName).toBeVisible();
    await authorName.click();
    await page.waitForTimeout(5000);
    const authorPageURL = page.url();
    const response = await request.get(authorPageURL);
    expect(response.status()).toBe(200);
    console.log(response.status(), 'status code for', authorPageURL);
    await page.goBack();
    await page.waitForTimeout(5000);
    // check author name visible in author section
    const authorNameAuthorSection = await page.locator("div[class='flex items-center '] div span[itemprop='name']");
    await expect(authorNameAuthorSection).toBeVisible();
    await authorNameAuthorSection.click();
    await page.waitForTimeout(5000);
    const authorPageURL2 = page.url();
    const response2 = await request.get(authorPageURL2);
    expect(response2.status()).toBe(200);
    console.log(response2.status(), 'status code for', authorPageURL2);
    const authorPagName = await page.locator("")

  });

  test('TC_15 : Verify Social Media Share Icons are Visible on Article Page.', async ({ page, context, request }) => {

    test.setTimeout(150000);
    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    await firstArticle.click();
    await page.waitForTimeout(10000);
    const socialMediaShareBlock = page.locator("[class='flex items-center gap-6 social-icon-container']");
    await expect(socialMediaShareBlock).toBeVisible();
    await expect(page.getByTitle('Share on Facebook')).toBeVisible();
    await expect(page.getByTitle('Share on LinkedIn')).toBeVisible();
    await expect(page.getByTitle('Share on Twitter')).toBeVisible();
  });


  test('TC_16 : Verify Topic Tags Render Properly on Article Page', async ({ page, context, request }) => {

    test.setTimeout(150000);
    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    await firstArticle.click();
    await page.waitForTimeout(5000);
    const topicTags = page.locator("[class='text-lg bg-zinc-200 hover:bg-orange hover:text-white px-3 py-1 rounded-md']");
    const count = await topicTags.count();
    expect(count).toBeGreaterThan(0);

    // assert every tag is visible
    for (let i = 0; i < count; i++) {
      await expect(topicTags.nth(i)).toBeVisible();
      console.log(`Topic tag ${i + 1}: ` + await topicTags.nth(i).innerText());
    }
  });

  test('TC_17 : Verify Topic Tag Navigation Loads with Status 200', async ({ page, request }) => {

    test.setTimeout(150000);
    const firstArticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    await firstArticle.click();
    await page.waitForTimeout(5000);
    const topicTags = page.locator("[class='text-lg bg-zinc-200 hover:bg-orange hover:text-white px-3 py-1 rounded-md']");
    const tagCount = await topicTags.count();
    console.log("Total Topic Tags Found:", tagCount);
    for (let i = 0; i < tagCount; i++) {
      const tagText = await topicTags.nth(i).innerText();
      console.log(`Clicking on topic tag: ${tagText}`);
      await Promise.all([
        topicTags.nth(i).click(),
        await page.waitForTimeout(5000),
      ]);
      const currentURL = page.url();
      expect(currentURL).toContain('/tag/');
      const response = await request.get(currentURL);
      expect(response.status()).toBe(200);
      console.log(response.status(), 'status code for', currentURL);
      await page.goBack();
      await page.waitForTimeout(5000);
    }
  });

  test('TC_18 : Validate Redirect from /videos/index to /videos Works Correctly', async ({ page, baseURL }) => {
    test.setTimeout(150000);


    const response = await page.goto(`${baseURL}/videos/index`, { waitUntil: "networkidle" });


    const redirectedFrom = response.request().redirectedFrom();

    if (!redirectedFrom) {
      throw new Error(" Redirect did NOT happen — Page did not redirect from /videos/index");
    }

    console.log("Redirect chain found ➜", redirectedFrom.url());

    await expect(page).toHaveURL(/\/videos$/);

    expect(response.status()).toBe(200);

    const videoTitle = page.locator("[class='text-left text-5xl md:text-6xl text-foreground font-bold mb-4']");
    await expect(videoTitle).toBeVisible();

    console.log(" Redirect working correctly ➜ /videos/index → /videos");
  });

  test('TC_19 : Validate Our Product links open correctly', async ({ page }) => {
    test.setTimeout(150000);

    const hp = new HomePage(page);

    // Wait until product block is visible
    await hp.outProductBlock.waitFor({ state: "visible", timeout: 15000 });

    const productLinks = hp.outProductBlock.locator('a');
    const linkCount = await productLinks.count();
    console.log(`\n🔍 Total Our Product Links Found: ${linkCount}\n`);

    for (let i = 0; i < linkCount; i++) {
      const link = productLinks.nth(i);
      const href = await link.getAttribute('href');

      console.log(`\n➡ Checking Link ${i + 1}: ${href}`);

      // Open → either new tab OR same tab WITHOUT WAITING ENDLESSLY
      let popupPage = null;
      try {
        popupPage = await Promise.race([
          page.waitForEvent('popup', { timeout: 5000 }).catch(() => null),
          (async () => { await link.click(); return null; })()
        ]);
      } catch { }

      // 🔹 CASE-1 → Opened in new tab
      if (popupPage) {
        console.log(`🆕 NEW TAB → ${popupPage.url()}`);
        await popupPage.waitForLoadState('domcontentloaded');

        expect.soft(popupPage.url()).not.toContain("404");
        expect.soft(popupPage.url()).not.toContain("error");
        console.log(`✅ Link opened successfully in new tab: ${popupPage.url()}`);

        await popupPage.close();
      }
      // 🔹 CASE-2 → Opened in SAME TAB
      else {
        console.log(`↪ SAME TAB → ${page.url()}`);

        await page.waitForLoadState('domcontentloaded');

        expect.soft(page.url()).not.toContain("404");
        expect.soft(page.url()).not.toContain("error");

        // Return home without breaking locator reference
        await page.goto('/', { waitUntil: "domcontentloaded" });
        console.log(`✅ Link opened successfully in same tab: ${page.url()}`);

        // Re-locate fresh elements again (important!)
        await hp.outProductBlock.waitFor({ state: "visible" });
      }
    }

    console.log(`\n🎉 All product links validated successfully!\n`);
    console.log('total links checked:', linkCount);
  });

  test('TC_20 : Validate in NPS rating images are not broken }) => {', async ({ page, baseURL }) => {
    test.setTimeout(150000);

    const npsButton = page.locator("[class='font-medium text-lg whitespace-nowrap']").first();
    await npsButton.click();
    await page.waitForTimeout(10000);
    const npsModal = page.locator("[class='w-full z-10']");
    await expect(npsModal).toBeVisible();


    const ratingImages = npsModal.locator('img');
    const imageCount = await ratingImages.count();
    console.log(`Total NPS Rating Images Found: ${imageCount}`);
    for (let i = 0; i < imageCount; i++) {
      const imgSrc = await ratingImages.nth(i).getAttribute('src');
      console.log(`Checking image ${i + 1}: ${imgSrc}`);
      const response = await page.request.get(imgSrc);
      expect(response.status()).toBe(200);
      console.log(`Image ${i + 1} is valid with status: ${response.status()}`);

    }

  });


  test('TC_21 : Validate author page loads with satus code 200', async ({ page, request }) => {
    test.setTimeout(150000);

    const authorLink = await page.locator("div[class='border-b-0.5 border-border last:border-b-0'] div[class=' pt-0 pb-4'] span[class='text-inactiveGray font-normal truncate capitalize flex-1 min-w-0'] a").first();
    await authorLink.click();
    await page.waitForTimeout(10000);
    const authorPageURL = page.url();
    const response = await request.get(authorPageURL);
    expect(response.status()).toBe(200);
    console.log(response.status(), 'status code for', authorPageURL);

  });

  test('TC_22 : Validate author page author name and image is displayed correctly', async ({ page }) => {
    test.setTimeout(150000);
    const authorLink = await page.locator("div[class='border-b-0.5 border-border last:border-b-0'] div[class=' pt-0 pb-4'] span[class='text-inactiveGray font-normal truncate capitalize flex-1 min-w-0'] a").first();
    await authorLink.click();
    await page.waitForTimeout(10000);
    await page.locator("h1[class='text-5xl md:text-7xl font-medium']").isVisible();
    const authorName = page.locator("h1[class='text-5xl md:text-7xl font-medium']");
    await expect(authorName).toBeVisible();
    console.log("Author Name:", await authorName.innerText());

    //author image is not broken 
    //const  authorImage = page.getByRole('img', { name: 'Samriddhi Srivastava' });
    const authorImageContainer = page.locator('.md\\:w-1\\/6');
    // await expect(authorImage).toBeVisible();
    // const imgSrc = await authorImage.getAttribute('src');
    // console.log(`Author image src: ${imgSrc}`);
    // const response = await page.request.get(imgSrc);
    // expect(response.status()).toBe(200);
    // console.log(`Author image is valid with status: ${response.status()}`);

    const authorImage = authorImageContainer.locator('img');
    await expect(authorImage).toBeVisible();
    const imgSrc = await authorImage.getAttribute('src');
    console.log(`Author image src: ${imgSrc}`);
    const response = await page.request.get(imgSrc);
    expect(response.status()).toBe(200);
    console.log(`Author image is valid with status: ${response.status()}`);

  });

  test('TC_23 : Validate article is displayed in contribution section in author page', async ({ page }) => {
    test.setTimeout(150000);
    const authorLink = await page.locator("div[class='border-b-0.5 border-border last:border-b-0'] div[class=' pt-0 pb-4'] span[class='text-inactiveGray font-normal truncate capitalize flex-1 min-w-0'] a").first();
    await authorLink.click();
    await page.waitForTimeout(10000);
    await expect(page.locator("[class='overflow-hidden group items-start gap-x-3 lg:gap-x-7 flex flex-row justify-start border-b-0.5 border-border last:border-b-0 w-full lg:py-0 py-4']").first()).toBeVisible();

  });


  // test('TC_24 : Open every article and check status showing 200', async ({ page, request }) => {

  //   test.setTimeout(500000);



  //   const homePageSection = await page.locator("div[class='pt-10 lg:pt-16']");
  //   const articleLinks = homePageSection.locator("h3");
  //   const totalArticle = await articleLinks.count();
  //   console.log(`Total articles found: ${totalArticle}`);

  //   for (let i = 0; i < totalArticle; i++) {
  //     // Re-query the locator to avoid 'Node is detached from document' errors after goBack()
  //     const currentLink = page.locator("h3").nth(i);

  //     console.log(`Clicking on article ${i + 1}`);
  //     await currentLink.click();
  //     await page.waitForTimeout(5000);

  //     const currentURL = page.url();
  //     console.log(`Checking status for: ${currentURL}`);
  //     const response = await request.get(currentURL);

  //     expect(response.status()).toBe(200);

  //     await page.goBack();
  //     await page.waitForTimeout(5000);
  //   }
  // });



});