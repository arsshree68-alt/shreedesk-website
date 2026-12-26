export const site = {
  name: 'ShreeDesk',
  origin: 'https://shreedesk.in',
  language: 'en',
  tagline: ['Documents', 'Data', 'Decisions'],
  description:
    'Edit documents, work with PDFs, clean data and play quick games. Explore 28 browser tools and games in one place.',
  email: 'shreedesk.ars@gmail.com',
  emailConfirmed: true,
  socials: [{ label: 'Instagram @shree_desk', url: 'https://www.instagram.com/shree_desk/' }] as { label: string; url: string }[],
  features: { newsletter: true, latestUpdates: true, searchShortcut: true },
}
export const navigation = [
  ['Home', '/'],
  ['Products', '/products'],
  ['Solutions', '/solutions'],
  ['Blog', '/blog'],
  ['About', '/about'],
  ['Contact', '/contact'],
] as const
export const legal = [
  ['Privacy Policy', '/privacy'],
  ['Terms and Conditions', '/terms'],
] as const
