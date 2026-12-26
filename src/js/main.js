import { startStatus } from './status.js';
import { startUi } from './ui.js';
import { startSections } from './sections.js';
import { startMotion } from './motion.js';

// Each part stands alone: if one fails, the rest of the page still works.
for (const start of [startStatus, startUi, startSections, startMotion]) {
  try {
    start();
  } catch (error) {
    console.error(error);
  }
}
