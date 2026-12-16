// Optional one-time setup: creates the "Pets" custom object (associated with contacts)
// and adds three sample records. Run with: node scripts/setup-hubspot.js
require('dotenv').config();
const axios = require('axios');

const headers = {
    Authorization: `Bearer ${process.env.PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

const schema = {
    name: 'pets',
    labels: { singular: 'Pet', plural: 'Pets' },
    primaryDisplayProperty: 'name',
    requiredProperties: ['name'],
    searchableProperties: ['name', 'species'],
    properties: [
        { name: 'name', label: 'Name', type: 'string', fieldType: 'text' },
        { name: 'species', label: 'Species', type: 'string', fieldType: 'text' },
        { name: 'age', label: 'Age', type: 'number', fieldType: 'number' }
    ],
    associatedObjects: ['CONTACT']
};

const records = [
    { name: 'Luna', species: 'Dog', age: 4 },
    { name: 'Michi', species: 'Cat', age: 2 },
    { name: 'Kiwi', species: 'Parrot', age: 7 }
];

(async () => {
    try {
        const { data: created } = await axios.post('https://api.hubapi.com/crm/v3/schemas', schema, { headers });
        const objectTypeId = created.objectTypeId;
        console.log(`Custom object created: ${objectTypeId}`);

        await axios.post(
            `https://api.hubapi.com/crm/v3/objects/${objectTypeId}/batch/create`,
            { inputs: records.map((properties) => ({ properties })) },
            { headers }
        );
        console.log(`${records.length} records created.`);
        console.log(`Add this to your .env -> CUSTOM_OBJECT_TYPE=${objectTypeId}`);
    } catch (error) {
        console.error(error.response ? error.response.data : error.message);
        process.exit(1);
    }
})();
