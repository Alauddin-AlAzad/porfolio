import { api } from '../../data/api'
import { adminApi } from '../../data/adminApi'
import { SingleEditor } from '../../components/admin/Editors'

const fields = [
  { name: 'name', label: 'Name' },
  { name: 'firstName', label: 'First name' },
  { name: 'headline', label: 'Headline', type: 'lines', help: 'One title per line, e.g. "Machine Learning Engineer"' },
  { name: 'handle', label: 'Handle', placeholder: '@yourname' },
  { name: 'email', label: 'Email', type: 'email', nullable: true, help: 'Used by "Email Me". Empty: the button opens the contact form instead.' },
  { name: 'resumeUrl', label: 'Resume / CV link', nullable: true, wide: true, help: 'Paste the Google Drive share link (set to "Anyone with the link"): the button downloads the file directly. Google Docs and Dropbox links work too, or put resume.pdf in portfolio-client/public and write /resume.pdf. Empty hides the button.' },
  { name: 'availableForHire', label: 'Available for hire', type: 'toggle' },
  { name: 'hireUrl', label: '"Available for Hire" link', nullable: true, help: 'Optional. Empty: the button opens your LinkedIn link from Socials, else an email, else the contact form.' },
  { name: 'avatar', label: 'Avatar / logo', type: 'image', folder: 'profile', wide: true },
  { name: 'careerVideoUrl', label: 'Career video ("Hear me talk about it")', nullable: true, wide: true, help: 'A YouTube, Vimeo or Google Drive share link, or a direct .mp4 link. It plays when the career card is flipped.' },
  { name: 'funSideEnabled', label: 'Fun side open', type: 'toggle', help: 'Off: the home button turns into an "under construction" sign and /interesting shows a coming-soon screen instead of the 3D park.' },
  { name: 'funSideSoonCta', label: 'Fun side sign text (when off)', placeholder: 'Under construction' },
  { name: 'funSideSoon', label: 'Fun side coming-soon message (when off)', wide: true },
  { name: 'funSidePrompt', label: 'Fun side line' },
  { name: 'funSideCta', label: 'Fun side button' },
  { name: 'funSideDisclaimer', label: 'Fun side disclaimer', wide: true },
  {
    name: 'music', label: 'Background music', type: 'repeater', itemLabel: 'Track', wide: true,
    help: 'The first track plays by default; visitors can pick another from the header. Use an mp3 link or a /music/... path.',
    newItem: () => ({ title: '', url: '' }),
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'url', label: 'Audio link', wide: true },
    ],
  },
  { name: 'footer.copyright', label: 'Footer copyright' },
  { name: 'footer.tagline', label: 'Footer tagline' },
]

export default function ProfileAdmin() {
  return (
    <SingleEditor title="Profile" query={{ queryKey: ['profile'], queryFn: api.getProfile }} fields={fields}
      save={(value) => adminApi.saveSingle('profile', value)} invalidate={['profile']} />
  )
}
