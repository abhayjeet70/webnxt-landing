export const offers = {
 'Landing pages':[
  ['Landing page',8000,'One focused page for your next campaign, with a clear path from first click to enquiry.'],
  ['3D landing page',12000,'Show your product in motion with a cinematic, interactive 3D page.']],
 'Websites':[
  ['Basic website',20000,'Five pages and one month of support. Hosting is separate.'],
  ['Standard website',27000,'Unlimited pages, hosting and a year of support.'],
  ['Advanced website',30000,'3D visuals, an admin panel and database, plus hosting and a year of support.']],
 'E-commerce':[
  ['E-commerce Pro',25000,'Launch with up to 10 products, an admin panel and a year of support.'],
  ['E-commerce Max',40000,'Manage up to 100 products with an admin panel and a year of dedicated support.']],
 'Social media':[
  ['Social Basic',15000,'Four posts a week across Instagram, Facebook and LinkedIn.'],
  ['Social Standard',25000,'Five posts a week with social management, video editing and graphic design.'],
  ['Social Advanced',40000,'Add creative direction and a dedicated shoot to your social content plan.']]
}
export const money = n => '₹'+n.toLocaleString('en-IN')
export const chat = message => 'https://wa.me/919203285340?text='+encodeURIComponent(message)
export const discount=30
export const hello = chat("Hi Webnxt! I'd like to discuss your "+discount+"% grand opening offer.")

export const price=n=>n*(100-discount)/100
const launch=Date.parse('2026-12-14T00:00:00+05:30')
export const launchStatus=(now=Date.now())=>now<launch?'before':now<launch+86400000?'today':'live'
