export interface LegalDoc { title: string; intro: string; sections: { h: string; p: string }[] }

const note = 'This is starter text and should be reviewed by a qualified professional before you rely on it.';

export const legal: Record<'privacy' | 'terms', LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    intro: `How the ShreeDesk main website handles information. ${note}`,
    sections: [
      { h: 'Scope', p: 'This policy covers the main ShreeDesk website. Applications on other subdomains may have their own policies.' },
      { h: 'Information we collect', p: 'The website has no accounts and does not currently use analytics, advertising or tracking cookies. Our hosting provider may process standard technical request data, such as IP addresses, to deliver and protect the site.' },
      { h: 'Contact form', p: 'The contact form only prepares an email in your own email app. The website itself does not receive or store what you type.' },
      { h: 'Newsletter', p: 'Newsletter signup is not available yet. This policy will be updated if it launches.' },
      { h: 'External links', p: 'Links to other sites and ShreeDesk subdomains are governed by their own policies.' },
      { h: 'Changes', p: 'We may update this policy as the website changes. The current version is always on this page.' },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    intro: `Terms for using the ShreeDesk main website. ${note}`,
    sections: [
      { h: 'Using the website', p: 'You may browse and use this website for lawful purposes. Please do not attempt to disrupt or misuse it.' },
      { h: 'Products and availability', p: 'Products listed here may be planned and not yet available. Each product may have its own terms. Availability and features can change without notice.' },
      { h: 'Content', p: 'Sample articles are demonstrations and are not news, advice or announcements. Information is provided for general purposes only.' },
      { h: 'Ownership', p: 'Unless stated otherwise, the ShreeDesk name, logo and website content belong to ShreeDesk.' },
      { h: 'Disclaimer', p: 'The website is provided as is, without warranties of any kind, to the extent permitted by law.' },
      { h: 'Changes', p: 'We may update these terms. Continued use of the website means you accept the current version.' },
    ],
  },
};
