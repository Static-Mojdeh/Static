import type { SiteSetting } from '@/lib/supabase';

export type ContentField = {
  key: string;
  label: string;
  type: 'text' | 'textarea';
  default: string;
};

export type ContentGroup = {
  id: string;
  label: string;
  fields: ContentField[];
};

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    id: 'home',
    label: 'Homepage',
    fields: [
      { key: 'home_badge', label: 'Welcome badge', type: 'text', default: 'Welcome, curious reader' },
      { key: 'home_heading', label: 'Main heading', type: 'text', default: 'Exciting illustrated stories for everyone.' },
      { key: 'home_paragraph', label: 'Intro paragraph', type: 'textarea', default: 'Easy English for learners aged 4 to 18, from beginner Pre-A1 to advanced C1. Read 100% free for 2 months — no cards, no registration. Just pick a book and start reading!' },
      { key: 'home_cta_primary', label: 'Primary button', type: 'text', default: 'Start reading now' },
      { key: 'home_cta_secondary', label: 'Secondary button', type: 'text', default: 'Explore the school' },
      { key: 'home_levels_label', label: 'Levels section label', type: 'text', default: 'Choose your doorway' },
      { key: 'home_levels_heading', label: 'Levels section heading', type: 'text', default: 'Find a story that fits you.' },
      { key: 'home_levels_link', label: 'Levels section link', type: 'text', default: 'See the library' },
      { key: 'home_library_label', label: 'Library section label', type: 'text', default: 'The Secret Library' },
      { key: 'home_library_heading', label: 'Library section heading', type: 'text', default: 'A magical world of graded readers.' },
      { key: 'home_library_paragraph', label: 'Library section paragraph', type: 'textarea', default: 'Step inside a growing library of illustrated English stories. Twelve series across six levels, from first words to advanced adventures. Every book is chosen to match a reader\'s comfort and curiosity.' },
      { key: 'home_library_cta', label: 'Library section button', type: 'text', default: 'Enter the Library' },
      { key: 'home_treasure_heading', label: 'Treasure hunt heading', type: 'text', default: 'Read, hunt, and win!' },
      { key: 'home_treasure_paragraph', label: 'Treasure hunt paragraph', type: 'textarea', default: 'We\'ve hidden a secret clue inside one of our books. Read closely, find the treasure, and unlock a surprise reward.' },
      { key: 'home_treasure_step1', label: 'Treasure step 1', type: 'text', default: 'Pick any book and read for free.' },
      { key: 'home_treasure_step2', label: 'Treasure step 2', type: 'text', default: 'Look closely for the hidden secret.' },
      { key: 'home_treasure_step3', label: 'Treasure step 3', type: 'text', default: 'Find it and win a special prize.' },
      { key: 'home_reward1_title', label: 'Reward 1 title', type: 'text', default: '1-Year Free Scholarship' },
      { key: 'home_reward1_text', label: 'Reward 1 description', type: 'text', default: 'A full year at our English academy.' },
      { key: 'home_reward2_title', label: 'Reward 2 title', type: 'text', default: 'Luna Park Tickets' },
      { key: 'home_reward2_text', label: 'Reward 2 description', type: 'text', default: 'Tickets to an amusement park in Turkey.' },
      { key: 'home_feature1_title', label: 'Feature card 1 title', type: 'text', default: 'Cozy reading spaces' },
      { key: 'home_feature1_text', label: 'Feature card 1 text', type: 'text', default: 'Illustrated worlds that feel like home.' },
      { key: 'home_feature2_title', label: 'Feature card 2 title', type: 'text', default: 'Adventures for every age' },
      { key: 'home_feature2_text', label: 'Feature card 2 text', type: 'text', default: 'From 4 to 18, there is a story waiting.' },
      { key: 'home_feature3_title', label: 'Feature card 3 title', type: 'text', default: 'Read at your pace' },
      { key: 'home_feature3_text', label: 'Feature card 3 text', type: 'text', default: 'Pick up where you left off, any time.' },
      { key: 'home_mojde_heading', label: 'Teacher intro heading', type: 'text', default: 'Hi, I\'m Mojde.' },
      { key: 'home_mojde_paragraph', label: 'Teacher intro paragraph', type: 'textarea', default: 'I\'ve spent over 20 years teaching English, and I created these graded books to make reading fun, visual, and accessible to young learners around the world. Enjoy the stories!' },
      { key: 'home_mojde_cta', label: 'Teacher intro button', type: 'text', default: 'Start reading' },
    ],
  },
  {
    id: 'library',
    label: 'Library Page',
    fields: [
      { key: 'library_heading', label: 'Page heading', type: 'text', default: 'Choose a shelf and begin your next adventure.' },
      { key: 'library_paragraph', label: 'Page paragraph', type: 'textarea', default: 'A growing collection of graded English stories, arranged by level so every reader can find a comfortable first step.' },
      { key: 'library_collection_label', label: 'Collection banner label', type: 'text', default: 'The collection is growing' },
      { key: 'library_collection_heading', label: 'Collection banner heading', type: 'text', default: '200+ stories, one magical home.' },
      { key: 'library_collection_paragraph', label: 'Collection banner paragraph', type: 'textarea', default: 'New books, series, and reading adventures can be added as the school grows.' },
      { key: 'library_collection_cta', label: 'Collection banner button', type: 'text', default: 'Back to school' },
    ],
  },
  {
    id: 'cinema',
    label: 'Cinema Page',
    fields: [
      { key: 'cinema_heading', label: 'Page heading', type: 'text', default: 'Stories that move.' },
      { key: 'cinema_paragraph', label: 'Page paragraph', type: 'textarea', default: 'A growing collection of gentle animations, read-alouds, and learning adventures for curious minds.' },
    ],
  },
  {
    id: 'games',
    label: 'Game Room Page',
    fields: [
      { key: 'games_heading', label: 'Page heading', type: 'text', default: 'Play your way into learning.' },
      { key: 'games_paragraph', label: 'Page paragraph', type: 'textarea', default: 'The first world is ready to play. More adventures are coming soon.' },
    ],
  },
  {
    id: 'about',
    label: 'About Page',
    fields: [
      { key: 'about_heading', label: 'Page heading', type: 'text', default: 'Reading should feel like opening a secret door.' },
      { key: 'about_p1', label: 'Paragraph 1', type: 'textarea', default: 'The Static Online School is an imaginative online learning environment created by Mojde, an EFL teacher and educational designer with more than 20 years of teaching experience.' },
      { key: 'about_p2', label: 'Paragraph 2', type: 'textarea', default: 'Our first world, The Secret Library, is a growing English graded-reading library with illustrated stories for learners from Pre-A1 to C1. We believe reading should feel warm, visual, and full of wonder — not like a test.' },
      { key: 'about_p3', label: 'Paragraph 3', type: 'textarea', default: 'Hi! I\'m Mojde. I\'ve spent over 20 years teaching English, and I created these graded books to make reading fun, visual, and accessible to young learners around the world. Enjoy the stories!' },
      { key: 'about_p4', label: 'Paragraph 4', type: 'textarea', default: 'Over time, the school will grow to include a Cinema, Game Room, Main Course, Shop, Online Teaching, and new subject libraries. Every section is designed to be a welcoming part of a larger, magical school.' },
      { key: 'about_cta', label: 'Button text', type: 'text', default: 'Enter the Library' },
    ],
  },
  {
    id: 'auth',
    label: 'Login / Register Page',
    fields: [
      { key: 'auth_signup_heading', label: 'Register heading', type: 'text', default: 'Join the school' },
      { key: 'auth_signin_heading', label: 'Login heading', type: 'text', default: 'Welcome back!' },
      { key: 'auth_signup_paragraph', label: 'Register paragraph', type: 'text', default: 'Create an account to save your progress and bookmarks.' },
      { key: 'auth_signin_paragraph', label: 'Login paragraph', type: 'text', default: 'Sign in to continue your reading adventure.' },
    ],
  },
  {
    id: 'future',
    label: 'Coming Soon Pages',
    fields: [
      { key: 'future_badge', label: 'Badge text', type: 'text', default: 'Something magical is growing here' },
      { key: 'future_heading_suffix', label: 'Heading suffix (after section name)', type: 'text', default: 'is coming soon.' },
      { key: 'future_paragraph', label: 'Paragraph', type: 'textarea', default: 'This part of The Static Online School is still being prepared. Our little builders are working on it! More adventures are coming soon.' },
      { key: 'future_cta', label: 'Button text', type: 'text', default: 'Back to School' },
    ],
  },
  {
    id: 'footer',
    label: 'Footer',
    fields: [
      { key: 'footer_title', label: 'Footer title', type: 'text', default: 'The Static Online School' },
      { key: 'footer_tagline', label: 'Footer tagline', type: 'text', default: 'A little more wonder in every lesson.' },
    ],
  },
  {
    id: 'terms',
    label: 'Terms of Use',
    fields: [
      { key: 'terms_heading', label: 'Page heading', type: 'text', default: 'Terms of Use' },
      { key: 'terms_s1_heading', label: 'Section 1 heading', type: 'text', default: 'Acceptable Use' },
      { key: 'terms_s1_body', label: 'Section 1 body', type: 'textarea', default: 'By using The Static Online School, you agree to use the platform respectfully and for educational purposes. Disruptive, harmful, or unlawful behavior is not permitted.' },
      { key: 'terms_s2_heading', label: 'Section 2 heading', type: 'text', default: 'Educational Content' },
      { key: 'terms_s2_body', label: 'Section 2 body', type: 'textarea', default: 'All books, videos, games, and materials are provided for learning. We strive to keep content age-appropriate and accurate.' },
      { key: 'terms_s3_heading', label: 'Section 3 heading', type: 'text', default: 'Accounts' },
      { key: 'terms_s3_body', label: 'Section 3 body', type: 'textarea', default: 'You are responsible for keeping your account details safe. We collect only the information needed for authentication and reading progress.' },
      { key: 'terms_s4_heading', label: 'Section 4 heading', type: 'text', default: 'Intellectual Property' },
      { key: 'terms_s4_body', label: 'Section 4 body', type: 'textarea', default: 'The stories, illustrations, and materials on this site belong to The Static Online School and its creators. Please do not copy or redistribute them without permission.' },
      { key: 'terms_s5_heading', label: 'Section 5 heading', type: 'text', default: 'Future Paid Services' },
      { key: 'terms_s5_body', label: 'Section 5 body', type: 'textarea', default: 'Some features may become paid in the future. Free access periods and limits are configurable and may change over time.' },
      { key: 'terms_s6_heading', label: 'Section 6 heading', type: 'text', default: 'Changes to the Service' },
      { key: 'terms_s6_body', label: 'Section 6 body', type: 'textarea', default: 'We may update or change parts of the school over time. We will do our best to keep things running smoothly.' },
      { key: 'terms_s7_heading', label: 'Section 7 heading', type: 'text', default: 'Contact' },
      { key: 'terms_s7_body', label: 'Section 7 body', type: 'textarea', default: 'For questions about these terms, please contact the school directly.' },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy Policy',
    fields: [
      { key: 'privacy_heading', label: 'Page heading', type: 'text', default: 'Privacy Policy' },
      { key: 'privacy_intro', label: 'Intro paragraph', type: 'textarea', default: 'The Static Online School is designed around privacy by default. This page explains the limited educational data we collect and how we use it.' },
      { key: 'privacy_s1_heading', label: 'Section 1 heading', type: 'text', default: 'Data We Collect' },
      { key: 'privacy_s1_body', label: 'Section 1 body', type: 'textarea', default: 'We collect only what is necessary for: account management and authentication, reading progress, book completion, reading preferences and reactions, and educational functionality.' },
      { key: 'privacy_s2_heading', label: 'Section 2 heading', type: 'text', default: "Children's Privacy" },
      { key: 'privacy_s2_body', label: 'Section 2 body', type: 'textarea', default: 'This site is used by children and teenagers. We do not collect unnecessary personal data, do not expose children\'s personal information publicly, do not create public student profiles, and do not make reading progress publicly visible.' },
      { key: 'privacy_s3_heading', label: 'Section 3 heading', type: 'text', default: 'Parental Consent' },
      { key: 'privacy_s3_body', label: 'Section 3 body', type: 'textarea', default: 'Where legally required, appropriate consent and parental/guardian mechanisms are provided. Please contact us if you have questions about a child\'s account.' },
      { key: 'privacy_s4_heading', label: 'Section 4 heading', type: 'text', default: 'Data We Do Not Collect' },
      { key: 'privacy_s4_body', label: 'Section 4 body', type: 'textarea', default: 'We do not collect unnecessary personal information. We do not use invasive tracking. Guest reading limits are based on simple, non-invasive session timing.' },
      { key: 'privacy_s5_heading', label: 'Section 5 heading', type: 'text', default: 'Contact' },
      { key: 'privacy_s5_body', label: 'Section 5 body', type: 'textarea', default: 'For privacy questions, please contact the school directly.' },
    ],
  },
];

const allFields = CONTENT_GROUPS.flatMap((g) => g.fields);
const defaults: Record<string, string> = {};
for (const field of allFields) defaults[field.key] = field.default;

export const CONTENT_DEFAULTS = defaults;

export function contentFromSettings(settings: SiteSetting[]): Record<string, string> {
  const result: Record<string, string> = { ...defaults };
  for (const setting of settings) {
    if (setting.key in defaults) result[setting.key] = setting.value;
  }
  return result;
}
