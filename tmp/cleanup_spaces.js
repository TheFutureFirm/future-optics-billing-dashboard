const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('.next')) {
                results = results.concat(walk(file));
            }
        } else {
            if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('c:/Users/denni/Documents/future-billing/app').concat(walk('c:/Users/denni/Documents/future-billing/components'));

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    if (content.includes('uppercase  ')) {
        console.log(`Fixing ${file}`);
        content = content.replace(/uppercase  /g, 'uppercase ');
        fs.writeFileSync(file, content, 'utf8');
    }
});
