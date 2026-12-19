import type { Article } from '../types/content.ts'
export const articles: Article[] = [
  {
    slug: 'clean-a-spreadsheet',
    title: 'How to clean a spreadsheet before you analyse it',
    category: 'Data',
    featured: true,
    demo: false,
    image: 'tables',
    description:
      'A practical check for duplicates, mismatched dates and missing values, using a simple attendance sheet.',
    sections: [
      {
        heading: 'Decide what one row means',
        paragraphs: [
          'Imagine an attendance sheet with three columns for student ID, session date and attendance status. A student appears on Monday and Tuesday. If you remove duplicates using only the ID, you lose a day of attendance.',
          'Write down what makes one row unique. For this sheet, start with the student ID and date. If students attend multiple sessions a day, include the session as well.',
        ],
      },
      {
        heading: 'Protect the original',
        paragraphs: [
          'Keep a copy of the original sheet and do the cleanup on a second tab. Record the number of rows before changing anything. If the total changes, you will have a quick way to check why.',
          'Look at the ID column first. A leading zero in 0042 may be part of the identifier. Store these values as text when importing the file.',
        ],
      },
      {
        heading: 'Look for differences that hide in plain sight',
        paragraphs: [
          'Filter the status column to see its distinct entries. A trailing space can create a second group for “Present”. Standardise the spelling and remove extra spaces on the working tab.',
          'Check a date such as 03/04 with the person who created the sheet. Once you know which date it represents, choose an unambiguous display format such as 3 Apr 2026.',
        ],
      },
      {
        heading: 'Count the exceptions',
        paragraphs: [
          'A blank status may mean the register is incomplete. Keep those cells separate from confirmed absences and put them on a short review list.',
          'Finish by reconciling the counts. With 30 expected entries, 25 marked present and three absent, two are still unresolved. Reporting that gap makes the summary easier to trust.',
        ],
      },
    ],
  },
  {
    slug: 'check-before-sharing-a-pdf',
    title: 'A five-minute check before you share a PDF',
    category: 'Documents',
    featured: false,
    demo: false,
    image: 'papers',
    description:
      'Catch missing pages, awkward breaks and unreadable scans before a document leaves your desk.',
    sections: [
      {
        heading: 'Open the exported file',
        paragraphs: [
          'A proposal looks right in the editor, but the exported file has a blank final page. You can catch that problem by opening the actual PDF you plan to attach.',
          'Use the thumbnail view. Count the pages, look for sideways scans and check that tables have headers on every page where someone will need them.',
        ],
      },
      {
        heading: 'Read the smallest detail',
        paragraphs: [
          'Try the footnotes and table labels on a phone. If you need to zoom in repeatedly, consider a larger text size or moving a wide table onto its own landscape page.',
          'Search for a sentence you can see. If the search fails, the document may be a scan without a text layer. Keep an accessible text version for readers who need it.',
        ],
      },
      {
        heading: 'Check the handoff',
        paragraphs: [
          'Open the links and confirm the recipient can access any linked resources. Review the file name, comments and properties for internal information. Rename it clearly, for example Workshop-agenda-2026-12.pdf.',
          'Finally, read the first line and last line once more. You might spot a cover page or appendix carried over from an earlier draft.',
        ],
      },
    ],
  },
  {
    slug: 'organise-project-files',
    title: 'A simpler way to name and organise project files',
    category: 'Productivity',
    featured: false,
    demo: false,
    image: 'folders',
    description:
      'Give drafts, source files and approved copies a predictable home so the right version is easy to find.',
    sections: [
      {
        heading: 'Start with the next person to open the folder',
        paragraphs: [
          'Suppose you are handing a workshop over to a colleague. They need the agenda, a sheet of registrations and a final presentation. A folder full of files called final, final-new and final2 makes that much harder.',
          'Create three folders named Inputs, Working and Approved. Put the original material in Inputs. Keep editable drafts in Working, and move only signed-off copies to Approved.',
        ],
      },
      {
        heading: 'Use the same order every time',
        paragraphs: [
          'A name such as 2026-12-17_Workshop_Agenda_v03 gives a date, project, document type and revision. Put the date first if you usually look for files by day. Put the project first if you work across several events at once.',
          'Use two digits for revisions. Even in a simple alphabetical view, v10 will follow v09. If your editor already keeps version history, use this convention for exported copies.',
        ],
      },
      {
        heading: 'Test the handover',
        paragraphs: [
          'Ask a teammate to find the approved agenda without help. Watch where they look first. If the project has recurring confusion, put one short note in the top folder explaining where to find the latest release.',
        ],
      },
    ],
  },
]
export const articlePath = (a: Article) => '/blog/' + a.slug
export function readingTime(a: Article) {
  return (
    Math.max(
      1,
      Math.ceil(
        a.sections
          .flatMap((s) => [s.heading, ...s.paragraphs])
          .join(' ')
          .trim()
          .split(/\s+/).length / 200,
      ),
    ) + ' min read'
  )
}
