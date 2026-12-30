import { expect, test } from 'vitest';
import { mainScript } from '../src/update';

test('finds the main script of a built page', () => {
  expect(mainScript('<script type="module" crossorigin src="/learn-piano/assets/index-D_imQucU.js"></script>')).toBe('assets/index-D_imQucU.js');
  expect(mainScript('https://x.github.io/learn-piano/assets/index-Ab_9-z.js')).toBe('assets/index-Ab_9-z.js');
  expect(mainScript('<p>no script</p>')).toBeUndefined();
});
