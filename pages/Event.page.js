const { expect } = require('@playwright/test');

class EventPage {
  constructor(page) {
    this.page = page;
    this.eventLink = page.getByRole('link', { name: 'Events', exact: true });
    this.closePopup = page.locator('#pushengage-opt-in-9-close');
    this.eventCards = page.locator("[class='flex flex-col lg:flex-row gap-4']");    
    this.eventyearField = page.locator("[class='flex flex-col overflow-y-auto h-screen w-full pr-28 custom-scrollbar']");
}   
}
module.exports = { EventPage };