import { About } from './About';
import { Services } from './Services';
import { Process } from './Process';
import { Projects } from './Projects';
import { Contact } from './Contact';
import '../styles/studio.css';

/**
 * Everything below the hero, in its own chunk so it never delays the first paint.
 * Order follows the story and the spectrum (see `chapters` in content/sections.ts):
 * who we are → what we make → how → proof → your idea. Skills has its own page (/skills);
 * the nav's Work button opens the full list (/work), while the showcase here gives a taste of it.
 */
export const SECTIONS = [About, Services, Process, Projects, Contact];
