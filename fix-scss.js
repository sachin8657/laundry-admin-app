const fs = require('fs');
const path = require('path');

// Files to fix
const files = [
  'src/app/pages/home/home.component.scss',
  'src/app/pages/bookings/bookings.component.scss',
  'src/app/pages/engineers/engineers.component.scss',
  'src/app/pages/reports/reports.component.scss',
  'src/app/pages/assign-engineer/assign-engineer.component.scss',
  'src/app/pages/login/login.component.scss'
];

// Common replacements
const replacements = [
  // Variables
  { from: /\$border/g, to: 'var(--border)' },
  { from: /\$surface/g, to: 'var(--surface)' },
  { from: /\$shadow/g, to: 'var(--shadow)' },
  { from: /\$text-dark/g, to: 'var(--text-primary)' },
  { from: /\$text-secondary/g, to: 'var(--text-secondary)' },
  { from: /\$text-light/g, to: 'var(--text-light)' },
  { from: /\$primary/g, to: 'var(--primary)' },
  { from: /\$primary-light/g, to: 'var(--primary-light)' },
  { from: /\$primary-dark/g, to: 'var(--primary-dark)' },
  { from: /\$accent/g, to: 'var(--accent)' },
  { from: /\$success/g, to: 'var(--success)' },
  { from: /\$danger/g, to: 'var(--danger)' },
  { from: /\$warning/g, to: 'var(--warning)' },
  { from: /\$background/g, to: 'var(--background)' },
  
  // Common color.scale patterns - replace with appropriate rgba values (Light Green Theme)
  { from: /rgba\(99, 102, 241, 0\.05\)/g, to: 'rgba(113, 198, 165, 0.05)' },
  { from: /rgba\(99, 102, 241, 0\.1\)/g, to: 'rgba(113, 198, 165, 0.1)' },
  { from: /rgba\(99, 102, 241, 0\.2\)/g, to: 'rgba(113, 198, 165, 0.2)' },
  { from: /rgba\(99, 102, 241, 0\.3\)/g, to: 'rgba(113, 198, 165, 0.3)' },
  { from: /rgba\(99, 102, 241, 0\.02\)/g, to: 'rgba(113, 198, 165, 0.02)' },
  { from: /rgba\(99, 102, 241, 0\.15\)/g, to: 'rgba(113, 198, 165, 0.15)' },
  { from: /rgba\(99, 102, 241, 0\.4\)/g, to: 'rgba(113, 198, 165, 0.4)' },
  { from: /rgba\(99, 102, 241, 0\.7\)/g, to: 'rgba(113, 198, 165, 0.7)' },
  { from: /rgba\(59, 130, 246, 0\.05\)/g, to: 'rgba(113, 198, 165, 0.05)' },
  { from: /rgba\(59, 130, 246, 0\.02\)/g, to: 'rgba(113, 198, 165, 0.02)' },
  
  { from: /color\.scale\(var\(--text-primary\), \$lightness: 20%\)/g, to: 'var(--text-secondary)' },
  { from: /color\.scale\(var\(--text-primary\), \$lightness: 30%\)/g, to: 'var(--text-secondary)' },
  { from: /color\.scale\(var\(--text-primary\), \$lightness: 40%\)/g, to: 'var(--text-secondary)' },
  
  { from: /color\.scale\(var\(--success\), \$alpha: -90%\)/g, to: 'rgba(16, 185, 129, 0.1)' },
  { from: /color\.scale\(var\(--success\), \$alpha: -70%\)/g, to: 'rgba(16, 185, 129, 0.3)' },
  { from: /color\.scale\(var\(--danger\), \$alpha: -90%\)/g, to: 'rgba(239, 68, 68, 0.1)' },
  { from: /color\.scale\(var\(--danger\), \$alpha: -70%\)/g, to: 'rgba(239, 68, 68, 0.3)' },
  { from: /color\.scale\(var\(--accent\), \$alpha: -90%\)/g, to: 'rgba(14, 165, 233, 0.1)' },
  { from: /color\.scale\(var\(--accent\), \$alpha: -70%\)/g, to: 'rgba(14, 165, 233, 0.3)' },
  { from: /color\.scale\(var\(--accent\), \$lightness: -10%\)/g, to: 'var(--accent)' },
  
  { from: /color\.scale\(var\(--border\), \$alpha: -50%\)/g, to: 'rgba(226, 232, 240, 0.5)' },
  { from: /color\.scale\(var\(--shadow\), \$alpha: -70%\)/g, to: 'rgba(0, 0, 0, 0.03)' },
  { from: /color\.scale\(var\(--background\), \$lightness: -5%\)/g, to: 'rgba(0, 0, 0, 0.03)' },
  { from: /color\.scale\(var\(--background\), \$lightness: 10%\)/g, to: 'rgba(255, 255, 255, 0.1)' },
  
  // Text patterns
  { from: /color\.scale\(\#f39c12, \$alpha: -90%\)/g, to: 'rgba(243, 156, 18, 0.1)' },
  { from: /color\.scale\(\#ffa500, \$alpha: -95%\)/g, to: 'rgba(255, 165, 0, 0.05)' },
  { from: /color\.scale\(\#ffa500, \$alpha: -90%\)/g, to: 'rgba(255, 165, 0, 0.1)' },
];

files.forEach(file => {
  const filePath = path.resolve(file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    replacements.forEach(replacement => {
      content = content.replace(replacement.from, replacement.to);
    });
    
    fs.writeFileSync(filePath, content);
    console.log(`Fixed: ${file}`);
  } else {
    console.log(`File not found: ${file}`);
  }
});

console.log('All SCSS files have been fixed!');
