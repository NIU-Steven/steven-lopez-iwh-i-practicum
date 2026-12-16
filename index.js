require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
// The token and the custom object type live in a local .env file (ignored by git).
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
// objectTypeId of the custom object (e.g. 2-12345678) or its fully qualified name (e.g. p_pets)
const CUSTOM_OBJECT_TYPE = process.env.CUSTOM_OBJECT_TYPE;
// Internal names of the three custom properties
const PROPERTIES = ['name', 'species', 'age'];

if (!PRIVATE_APP_ACCESS || !CUSTOM_OBJECT_TYPE) {
    console.warn('Missing PRIVATE_APP_ACCESS or CUSTOM_OBJECT_TYPE in .env');
}

const customObjectsUrl = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;
const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// ROUTE 1 - Homepage: list the custom object records in a table
app.get('/', async (req, res) => {
    const url = `${customObjectsUrl}?limit=100&properties=${PROPERTIES.join(',')}`;
    try {
        const resp = await axios.get(url, { headers });
        const data = resp.data.results;
        res.render('homepage', { title: 'Pets | Integrating With HubSpot I Practicum', data });
    } catch (error) {
        console.error(error.response ? error.response.data : error.message);
        res.status(500).send('Could not load the custom object records from HubSpot.');
    }
});

// ROUTE 2 - Form to create a new custom object record
app.get('/update-cobj', (req, res) => {
    res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});

// ROUTE 3 - Create the record in the CRM with the form data, then go back to the homepage
app.post('/update-cobj', async (req, res) => {
    const newRecord = {
        properties: {
            name: req.body.name,
            species: req.body.species,
            age: req.body.age
        }
    };
    try {
        await axios.post(customObjectsUrl, newRecord, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response ? error.response.data : error.message);
        res.status(500).send('Could not create the record in HubSpot.');
    }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));
