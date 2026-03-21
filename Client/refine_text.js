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

    content = content.replace(/\btext-gold-700\b/g, 'text-gray-400');
    content = content.replace(/\btext-gold-500\b/g, 'text-white');
    content = content.replace(/\btext-gold-600\b/g, 'text-gray-200');

    // Find typical Lucide icons and give them text-gold-500 instead of text-white
    content = content.replace(/<(Store|Shopping[A-Za-z]*|User|Search|Menu|X|Chevron[A-Za-z]*|Star|Heart|Trash|Edit|Plus|Minus|Check[A-Za-z]*|Alert[A-Za-z]*|Info|Package|Trending[A-Za-z]*|Activity|PowerOff|Arrow[A-Za-z]*|CreditCard|Upload)( [^>]*)text-white([^>]*)>/g, '<$1$2text-gold-500$3>');

    if (content !== original) {
        fs.writeFileSync(filepath, content, 'utf8');
        modifiedCount++;
    }
});

console.log(`Refined ${modifiedCount} files for white text and gold icons.`);
