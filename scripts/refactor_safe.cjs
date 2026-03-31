const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

const cardClassDef1 = `const cardClass = cn(
  "backdrop-blur-md border transition-all duration-500 rounded-3xl shadow-xl overflow-hidden relative group",
  "bg-gradient-to-br from-white/40 to-gd/5 dark:from-white/5 dark:to-gd/5 border-white/20 dark:border-white/10 hover:border-gd/30"
);`;

const cardClassDef2 = `const cardClass = cn(
  "backdrop-blur-md border transition-all duration-[500ms] rounded-3xl shadow-xl overflow-hidden relative group",
  "bg-gradient-to-br from-white/40 to-gd/5 dark:from-white/5 dark:to-gd/5 border-white/20 dark:border-white/10 hover:border-gd/30"
);`;

const cardGlowDef1 = `const CardGlow = () => (
  <div className="absolute -right-4 -top-4 w-16 h-16 bg-gd/10 rounded-full blur-2xl group-hover:bg-gd/20 transition-all duration-500" />
);`;

const cardGlowDef2 = `const CardGlow = () => (
  <div className="absolute -right-4 -top-4 w-16 h-16 bg-gd/10 rounded-full blur-2xl group-hover:bg-gd/20 transition-all" />
);`;

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Safe Exact Delete
  content = content.replace(cardClassDef1 + '\n', '');
  content = content.replace(cardClassDef1, '');
  content = content.replace(cardClassDef2 + '\n', '');
  content = content.replace(cardClassDef2, '');
  content = content.replace(cardGlowDef1 + '\n', '');
  content = content.replace(cardGlowDef1, '');
  content = content.replace(cardGlowDef2 + '\n', '');
  content = content.replace(cardGlowDef2, '');

  // Exact UI Swaps
  content = content.replace(/<div className="absolute -right-4 -top-4 w-16 h-16 bg-gd\/10 rounded-full blur-2xl group-hover:bg-gd\/20 transition-all" \/>/g, '<CardGlow />');
  content = content.replace(/<div className="absolute -right-4 -top-4 w-16 h-16 bg-gd\/10 rounded-full blur-2xl group-hover:bg-gd\/20 transition-all duration-500" \/>/g, '<CardGlow />');

  // Regex string swaps 
  if (content !== original || content.includes('cardClass')) {
    content = content.replace(/\bcardClass\b/g, 'glassCardClass');
    
    if (content.includes('CardGlow') && !content.includes('import { CardGlow }')) {
       content = content.replace(/import { cn } from '\.\.\/lib\/utils';/g, "import { cn, glassCardClass } from '../lib/utils';\nimport { CardGlow } from '../components/CardGlow';");
       if (!content.includes('glassCardClass }')) {
          content = content.replace(/import React/g, "import { glassCardClass } from '../lib/utils';\nimport { CardGlow } from '../components/CardGlow';\nimport React");
       }
    } else if (content.includes('glassCardClass') && !content.includes('glassCardClass}')) {
       content = content.replace(/import { cn } from '\.\.\/lib\/utils';/g, "import { cn, glassCardClass } from '../lib/utils';");
    }
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}
console.log('Done safe refactor.');
