const { expect } = require('@playwright/test');


// class HomePage {
//   constructor(page) {
//     this.page = page;
//     this.cookieCloseBtn = 'button#cookie-close';
//     this.logo = page.getByRole('link', { name: 'People Matters Logo' });
//     this.hotTopicsSection = page.locator('.lg\\:w-\\[30\\%\\]').first();
//     this.hotTopicLinks = this.hotTopicsSection.locator("[class='text-base font-medium text-inkBlack flex-1 line-clamp-2']");
//     this.detailPageTitle = page.locator("h1");
//     // this.socialMediaBlock = page.locator("[class='mb-10 flex justify-center space-x-6 lg:flex-row flex-wrap']");
//     // this.socialMediaBlock = page.locator('footer');
//     this.socialMediaBlock = page.locator("[class='mb-10 flex justify-center space-x-6 lg:flex-row flex-wrap']");
//     this.outProductBlock = page.locator("[class='flex flex-wrap gap-8']");
//     this.firstarticle = page.locator("[class='text-inkBlack my-0 -tracking-[1%] md:text-4xl text-2xl font-medium mb-5 ']").first();
//   }

//   async goto() {
//     await this.page.goto('https://www.peoplematters.in');
//      await this.page.goto('https://sea.peoplemattersglobal.com/');
//     await this.page.goto('https://anz.peoplemattersglobal.com/');
//      await this.page.goto('https://me.peoplemattersglobal.com/');
    
//   }

//   async clickOnSkip() {
//   // const proceedButton = this.page.getByRole('button', { name: 'Skip' }).first();
//    const proceedButton = this.page.locator("[class='text-sm text-white flex items-center gap-1 absolute top-4 right-4']");

//     // Check if the button is visible and wait for it
//     if (await proceedButton.isVisible()) {
//       // If the button is visible, click it.
//       await proceedButton.click();
//     }

//   }
// }

//  module.exports = { HomePage };


// HomePage.js
class HomePage {
  constructor(page) {
    this.page = page;
    this.logo = page.getByRole('link', { name: 'People Matters Logo' });
    this.firstarticle = page.locator(".text-inkBlack.my-0.-tracking-\\[1\\%\\].md\\:text-4xl.text-2xl.font-medium.mb-5").first();
    this.socialMediaBlock = page.locator("[class='mb-10 flex justify-center space-x-6 lg:flex-row flex-wrap']");
     this.outProductBlock = page.locator("[class='flex flex-wrap gap-8']");
     this.footerSociaLinkBlock= page.locator('.mb-10.flex');
  }

  // async open(url) {
  //   await this.page.goto(url, { waitUntil: "networkidle" });
  // }


//   async open(url) {
//   await this.page.goto(url, {
//     waitUntil: 'networkidle',
//     timeout: 60000
//   });
// }

async open(url) {
  await this.page.goto(url, {
    // waitUntil: 'domcontentloaded',
    timeout: 600000
  });

}


  async clickOnSkip() {
    const skip = this.page.getByRole('button', { name: 'Skip' });
    // const skip = this.page.locator("[class*='text-sm text-white flex items-center gap-1 absolute top-4 right-4']");
    if (await skip.isVisible()) 
      await skip.click();
  }

   async validateSocialMediaLinks() {

    
    // Find all anchor tags (links) within the social media block.
    const links = await this.footerSociaLinkBlock.locator('a').all();

    // Loop through each link found.
    for (const link of links) {
      // Get the href attribute to check the URL.
      const href = await link.getAttribute('href');

      // Ensure the link has an 'href' and starts with 'https'.
      if (href && href.startsWith('https')) {
        // Create a promise to wait for the new tab (popup) to open upon clicking.
        const [newPage] = await Promise.all([
          this.page.waitForEvent('popup'),
          link.click(),
          this.page.waitForTimeout(5000)
        ]);

        try {
          // Wait for the new page to load completely.
          await this.page.waitForTimeout(10000);

          // Assert that the URL of the new page does not contain common error indicators.
          expect.soft(newPage.url(), `Navigation failed for link: ${href}`).not.toContain('error');
          expect.soft(newPage.url(), `Navigation failed for link: ${href}`).not.toContain('404');
          console.log(` failed link is: ${href}`);  

          // Log a success message.
          console.log(`Successfully navigated to: ${newPage.url()}`);

        } catch (error) {
          // If any part of the try block fails, a specific error message is logged.
          expect.soft(false, `Navigation to ${href} failed with error: ${error.message}`).toBe(true);
        } finally {
          // Always close the new page to avoid an excessive number of open tabs.
          await newPage.close();
        }
      }
    }
  }


    async validateOurProductLinks() {

    const links = await this.outProductBlock.locator("[class='block']").all();

    // Loop through each link found.
    for (const link of links) {
      // Get the href attribute to check the URL.

      const [newPage] = await Promise.all([
        this.page.waitForEvent('popup'),
        link.click()
      ]);
      await newPage.close();



    } 
   }

}

module.exports = { HomePage };
