// The /retro page, top to bottom. One list drives the section rail, the
// black-hole menu, the life star's stages and the old-URL redirects.
// `stage` is where the life star stands when that section ends.
export interface RetroSection {
  id: 'about' | 'experience' | 'education' | 'projects' | 'skills' | 'contact';
  label: string;
  menuLabel: string;
  stage: string;
}

export const RETRO_SECTIONS: readonly RetroSection[] = [
  { id: 'about', label: 'About', menuLabel: 'About', stage: 'main sequence' },
  { id: 'education', label: 'Education', menuLabel: 'Education', stage: 'subgiant' },
  { id: 'experience', label: 'Experience', menuLabel: 'Experience', stage: 'red giant' },
  { id: 'projects', label: 'Projects', menuLabel: 'Projects', stage: 'red supergiant' },
  { id: 'skills', label: 'Skills & Certifications', menuLabel: 'Skills & Certs', stage: 'wolf-rayet' },
  { id: 'contact', label: 'Transmissions', menuLabel: 'Transmissions', stage: 'neutron star' },
];
