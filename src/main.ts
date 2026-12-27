import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import './style.css';
import { startApp, type Route } from './ui/app';
import { exercisesScreen } from './ui/screens/exercises';
import { homeScreen } from './ui/screens/home';
import { fingersLesson, keyboardLesson, lessonsScreen, positionLesson, readingLesson, rhythmLesson } from './ui/screens/lessons';
import { readingCourse } from './ui/screens/readingCourse';
import { practiceScreen } from './ui/screens/practice';
import { profilesScreen } from './ui/screens/profiles';
import { settingsScreen } from './ui/screens/settings';
import { movesLesson } from './ui/screens/movesLesson';
import { songsScreen } from './ui/screens/songs';
import { videosScreen } from './ui/screens/videos';
import { videoScreen } from './ui/screens/video';

const routes: Route[] = [
  { pattern: /^\/$/, title: 'Learn Piano', screen: homeScreen },
  { pattern: /^\/profiles$/, title: 'Profiles', screen: (root) => profilesScreen(root), needsProfile: false },
  { pattern: /^\/songs$/, title: 'Songs', screen: songsScreen },
  { pattern: /^\/practice\/([\w-]+)$/, title: 'Practice', screen: practiceScreen },
  { pattern: /^\/lessons$/, title: 'Lessons', screen: lessonsScreen },
  { pattern: /^\/lesson\/position$/, title: 'Hand position', screen: (root) => positionLesson(root) },
  { pattern: /^\/lesson\/keyboard$/, title: 'Find the keys', screen: keyboardLesson },
  { pattern: /^\/lesson\/fingers$/, title: 'Finger numbers', screen: fingersLesson },
  { pattern: /^\/lesson\/moves$/, title: 'Moving your hand', screen: (root) => movesLesson(root) },
  { pattern: /^\/lesson\/reading\/(treble|bass)$/, title: 'Reading notes', screen: readingLesson },
  { pattern: /^\/lesson\/rhythm$/, title: 'Rhythm', screen: rhythmLesson },
  { pattern: /^\/learn-reading\/(\d+)$/, title: 'How to read music', screen: readingCourse },
  { pattern: /^\/exercises$/, title: 'Finger strength', screen: exercisesScreen },
  { pattern: /^\/videos$/, title: 'Videos', screen: videosScreen },
  { pattern: /^\/video\/([\w-]{11})$/, title: 'Video', screen: videoScreen },
  { pattern: /^\/settings$/, title: 'Settings', screen: settingsScreen },
  {
    pattern: /^\/sheets$/, title: 'My sheet music',
    // Loaded on demand: pdf.js is large and only needed here.
    screen: async (root, ctx) => (await import('./ui/sheets')).renderSheets(root, ctx.profile.id),
  },
];

startApp(document.querySelector<HTMLDivElement>('#app')!, routes, (root) => profilesScreen(root));

// Offline support in production builds only (a service worker gets in the way during development).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
}
