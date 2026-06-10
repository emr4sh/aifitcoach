const fs = require('fs');
let c = fs.readFileSync('index.html', 'utf8');

c = c.replace(/calConsumedLocal \+= f\.totalCalories \|\| 0;/g, 'calConsumedLocal += (parseFloat(String(f.totalCalories || 0).replace(",", ".")) || 0);');

c = c.replace(/10 \* data\.profile\.weight \+ 6\.25 \* data\.profile\.height - 5 \* data\.profile\.age/g, '10 * parseFloat(String(data.profile.weight || 0).replace(",", ".")) + 6.25 * parseFloat(String(data.profile.height || 0).replace(",", ".")) - 5 * parseInt(data.profile.age || 0)');

c = c.replace(/bmr \* \(data\.profile\.activity \|\| 1\.2\)/g, 'bmr * (parseFloat(String(data.profile.activity || 1.2).replace(",", ".")) || 1.2)');

fs.writeFileSync('index.html', c);
console.log('Fixed math parsing logic.');
