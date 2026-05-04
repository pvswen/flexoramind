const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const exercisesPath = path.join(root, 'src', 'data', 'exercises.ts');
const exercisesData = fs.readFileSync(exercisesPath, 'utf8');

const targets = [
    'Walking_Lunge', 
    'Inchworm', 
    'Air_Bike', 
    'Back_Extension', 
    'Bridge',
    'Bodyweight_Walking',
    'Bicycle_Crunch'
];

targets.forEach(query => {
    console.log(`\nResults for "${query}":`);
    const regex = new RegExp('"id": "([^"]*)' + query + '([^"]*)"', 'gi');
    let match;
    let count = 0;
    while ((match = regex.exec(exercisesData)) !== null && count < 10) {
        console.log(`- Found ID: ${match[1]}${query}${match[2]}`);
        count++;
    }
});
