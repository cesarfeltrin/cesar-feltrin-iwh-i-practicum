require('dotenv').config();

const express = require('express');
const axios = require('axios');

const app = express();

const PRIVATE_APP_ACCESS = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
const CUSTOM_OBJECT_TYPE = process.env.HUBSPOT_CUSTOM_OBJECT_TYPE;
const PORT = process.env.PORT || 3000;

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

app.get('/', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}?properties=name,species,status&limit=100`;

    try {
        const resp = await axios.get(url, { headers });
        const data = resp.data.results;

        res.render('homepage', {
            title: 'Practicum Animals | HubSpot APIs',
            data
        });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).send('Error loading custom object records.');
    }
});

app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Add Practicum Animal'
    });
});

app.post('/update-cobj', async (req, res) => {
    const newRecord = {
        properties: {
            name: req.body.name,
            species: req.body.species,
            status: req.body.status
        }
    };

    const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;

    try {
        await axios.post(url, newRecord, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).send('Error creating custom object record.');
    }
});

app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
