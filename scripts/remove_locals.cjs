const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');
  const newLines = [];
  
  let skipGlassCard = false;
  let skipCardGlow = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.includes('const glassCardClass = cn(') || line.includes('const cardClass = cn(')) {
      skipGlassCard = true;
      continue;
    }
    
    if (line.includes('const CardGlow = () => (')) {
      skipCardGlow = true;
      continue;
    }

    if (skipGlassCard) {
      if (line.trim() === ');') {
        skipGlassCard = false;
      }
      continue;
    }

    if (skipCardGlow) {
      if (line.trim() === ');') {
        skipCardGlow = false;
      }
      continue;
    }

    newLines.push(line);
  }

  const content = newLines.join('\n');
  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Duplicate local definitions removed successfully.');
