const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // 1. Remove local cardClass definitions
  // Match any block declaring const cardClass = cn(...) up to hover:border-gd/30"\n); or similar
  content = content.replace(/const cardClass = cn\([\s\S]*?hover:border-gd\/30\"[\s\n]*\);\n?/g, '');
  content = content.replace(/const cardClass = cn\([\s\S]*?hover:border-gd\/30\"\n\s*\);\n?/g, '');
  
  // Also try explicit exact matches
  content = content.replace(/const cardClass = cn\(\n\s*"backdrop-blur-md border transition-all duration-500 rounded-3xl shadow-xl overflow-hidden relative group",\n\s*"bg-gradient-to-br from-white\/40 to-gd\/5 dark:from-white\/5 dark:to-gd\/5 border-white\/20 dark:border-white\/10 hover:border-gd\/30"\n\);\n?/g, '');
  content = content.replace(/const cardClass = cn\(\n\s*"backdrop-blur-md border transition-all duration-\[?500\]?ms? rounded-3xl shadow-xl overflow-hidden relative group",\n\s*"bg-gradient-to-br from-white\/40 to-gd\/5 dark:from-white\/5 dark:to-gd\/5 border-white\/20 dark:border-white\/10 hover:border-gd\/30"\n\);\n?/g, '');

  // 2. Remove local CardGlow
  content = content.replace(/const CardGlow = \(\) => \([\s\S]*?<\/[dD]iv>|\/>[\s\n]*\);\n?/g, '');

  // 3. Replace inline CardGlow usages and exact div strings
  content = content.replace(/<div className="absolute -right-4 -top-4 w-16 h-16 bg-gd\/10 rounded-full blur-2xl group-hover:bg-gd\/20 transition-all( duration-500)?" \/>/g, '<CardGlow />');
  
  // 4. Update the imports and usage of cardClass
  if (content !== original || content.includes('cardClass')) {
    content = content.replace(/\bcardClass\b/g, 'glassCardClass');
    
    // Auto-inject imports if they are needed
    if (content.includes('CardGlow') && !content.includes('import { CardGlow }')) {
       // Insert after React imports
       content = content.replace(/import { cn } from '\.\.\/lib\/utils';/g, "import { cn, glassCardClass } from '../lib/utils';\import { CardGlow } from '../components/CardGlow';");
       
       if (!content.includes('glassCardClass }')) {
          content = content.replace(/import React/g, "import { glassCardClass } from '../lib/utils';\nimport { CardGlow } from '../components/CardGlow';\nimport React");
       }
    } else if (content.includes('glassCardClass') && !content.includes('glassCardClass}')) {
       content = content.replace(/import { cn } from '\.\.\/lib\/utils';/g, "import { cn, glassCardClass } from '../lib/utils';");
    }
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    modifiedCount++;
    console.log('Modified', file);
  }
}
console.log('Total modified files:', modifiedCount);
