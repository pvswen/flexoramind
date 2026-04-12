const fs = require('fs');
const path = require('path');

const replaceInDir = (dir) => {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('FitRoutine')) {
        content = content.replace(/FitRoutine/g, 'FlexoraMind');
        fs.writeFileSync(fullPath, content);
        console.log('Updated', fullPath);
      }
    }
  });
};

replaceInDir(path.join(__dirname, 'src'));
console.log('Done replacement!');
