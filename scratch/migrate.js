import fs from 'fs';
import path from 'path';

const __dirname = path.resolve();

const srcDir = path.join(__dirname, 'api');
const destDir = path.join(__dirname, 'api-handlers');
const docsViewPath = path.join(__dirname, 'src', 'components', 'DocsView.jsx');

// Items to move
const itemsToMove = [
  'alqanime',
  'komiku',
  'webtoons',
  'utils',
  'status-stats.js'
];

try {
  // 1. Create destination directory if it doesn't exist
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
    console.log(`Created directory: ${destDir}`);
  }

  // 2. Move each item
  for (const item of itemsToMove) {
    const srcPath = path.join(srcDir, item);
    const destPath = path.join(destDir, item);

    if (fs.existsSync(srcPath)) {
      // If destination already exists, remove it first to overwrite cleanly
      if (fs.existsSync(destPath)) {
        fs.rmSync(destPath, { recursive: true, force: true });
      }
      fs.renameSync(srcPath, destPath);
      console.log(`Moved: ${item} -> api-handlers/${item}`);
    } else {
      console.log(`Warning: Source path ${srcPath} does not exist.`);
    }
  }

  // 3. Update DocsView.jsx to use /api/v1/...
  if (fs.existsSync(docsViewPath)) {
    console.log(`Reading ${docsViewPath}...`);
    let content = fs.readFileSync(docsViewPath, 'utf8');
    
    // Replace all occurrences of /api/ with /api/v1/
    // We target "/api/" or `/api/` or '/api/' or just /api/ text in jsx
    // To be safe, we can do a global replace of '/api/' with '/api/v1/' and '/api/' with '/api/v1/'
    // but a general regex replace of /([^v])\/api\//g is safer to avoid double v1 if run twice.
    // Let's use a regex that matches "/api/" but not "/api/v1/"
    const originalCount = (content.match(/\/api\//g) || []).length;
    
    // Replace /api/ (not followed by v1/) with /api/v1/
    content = content.replace(/\/api\/(?!v1\/)/g, '/api/v1/');
    
    fs.writeFileSync(docsViewPath, content, 'utf8');
    const newCount = (content.match(/\/api\/v1\//g) || []).length;
    console.log(`Updated DocsView.jsx: Replaced ${originalCount} occurrences of /api/ with /api/v1/ (Total v1 instances now: ${newCount})`);
  } else {
    console.log(`Warning: DocsView.jsx not found at ${docsViewPath}`);
  }

  console.log('Migration and code updates completed successfully!');
} catch (error) {
  console.error('Migration failed:', error);
  process.exit(1);
}
