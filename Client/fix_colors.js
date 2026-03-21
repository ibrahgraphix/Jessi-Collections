const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir, callback) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filepath = path.join(dir, file);
        if (filepath.includes('node_modules')) continue;
        const stats = fs.statSync(filepath);
        if (stats.isDirectory()) {
            walk(filepath, callback);
        } else if (stats.isFile() && (filepath.endsWith('.tsx') || filepath.endsWith('.jsx') || filepath.endsWith('.ts'))) {
            callback(filepath);
        }
    }
}

let modifiedCount = 0;

walk(srcDir, (filepath) => {
    let content = fs.readFileSync(filepath, 'utf8');
    let original = content;

    // Fix global text-black overrides that were mistakenly overriding white strings
    content = content.replace(/\btext-black\b/g, 'text-zinc-100');
    
    // Process line-by-line to ensure gold backgrounds have dark text
    let lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('bg-gold') || lines[i].includes('bg-primary')) {
            lines[i] = lines[i].replace(/\btext-zinc-100\b/g, 'text-[#1e1e1e]');
            lines[i] = lines[i].replace(/\btext-white\b/g, 'text-[#1e1e1e]');
        }
    }
    content = lines.join('\n');
    
    // Clean up generic hardcoded black backgrounds to VScode Dark theme backgrounds
    content = content.replace(/\bbg-\[\#0a0a0a\]\b/g, 'bg-[#1e1e1e]');
    content = content.replace(/\bbg-black\b/g, 'bg-[#1e1e1e]');
    content = content.replace(/\bbg-\[\#050505\]\b/g, 'bg-[#1e1e1e]');

    if (content !== original) {
        fs.writeFileSync(filepath, content, 'utf8');
        modifiedCount++;
    }
});

console.log(`Executed updates across ${modifiedCount} files for strict nyeusi/mpauko color coordination.`);
