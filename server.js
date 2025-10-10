require('dotenv').config();
const express = require('express');
const app = express();
const port = 8000;

const session = require('express-session');

app.use(session({
	secret: 'secret-key',
	resave: false,
	saveUninitialized: false
}))


const {google} = require('googleapis')
const oauth2Client = new google.auth.OAuth2(
	process.env.CLIENT_ID,
	process.env.CLIENT_SECRET,
	process.env.REDIRECT_URI,
);

// app.use(express.static('public'))

app.get('/config', (req, res) => {
	res.json({
		client_id: process.env.CLIENT_ID,
		redirect_uri: process.env.REDIRECT_URI,
		scopes: 'https://www.googleapis.com/auth/youtube.readonly'
	});
});

app.get('/auth', (req, res) => {
	const authUrl = oauth2Client.generateAuthUrl({
		access_type: 'offline',
		scope: 'https://www.googleapis.com/auth/youtube.readonly'
	});
	res.redirect(authUrl);
});

app.get('/auth/callback', async (req, res) => {
	console.log('Storing token...')
	const {code} = req.query;

	if (!code) {
		return res.status(400).send('No authorization code provided');
	}
	console.log('code: ', code);

	try {
		const {tokens} = await oauth2Client.getToken(code);
		oauth2Client.setCredentials(tokens);
		req.session.tokens = tokens;
		const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
		res.redirect('/dashboard')
	} catch(error) {
		console.error('Error exchanging code for tokens:', error);
    res.status(500).send('Authentication failed');
	}
});

app.get('/logout', (req, res) => {
	oauth2Client.revokeCredentials();
	res.redirect('/dashboard');
})

function requireAuth(req, res, next) {
	if (oauth2Client.credentials.access_token) {
		console.log("token verified: ", oauth2Client.credentials.access_token);
		next();
	} else {
		res.redirect('/auth')
	}
}

app.get('/dashboard', async (req, res) => {
	if (oauth2Client.credentials.access_token) {
		// placeholder page
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Livestream Schedule</title></head>
        <body>
          <h1>You are logged in</h1>
          <a href="/logout">Sign out</a>
        </body>
      </html>
    `);
		console.log("token verified: ", oauth2Client.credentials.access_token);

		// Get subscribers
		const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

		let subscriptions = [];
		let liveSubscriptions = [];
		let numSubscriptions = 0;
		let nextPageToken = '';

		do {
			const response = await youtube.subscriptions.list({
				part: 'id, snippet,contentDetails',
				mine: true,
				maxResults: 50,
				pageToken: nextPageToken,
				order: 'alphabetical'
			});

			subscriptions = subscriptions.concat(response.data.items)

			nextPageToken = response.data.nextPageToken;

			numSubscriptions += response.data.items.length;
		} while (nextPageToken);


		//for (let channel of subscriptions) {
			//console.log(channel.snippet.title);
		//}
		console.log('found ', numSubscriptions, ' subscriptions');

		console.log('1: ', subscriptions[0].snippet.title);
		console.log(subscriptions[0].snippet.liveBroadcastContent);

		// get a list of live channels
		/*
		let liveSubscriptions = [];
		for (let channel of subscriptions) {
			const response = await youtube.search.list({
				part: 'snippet',
				channelId: channel.snippet.channelId,
				type: 'video',
				eventType: 'live',
				maxResults: 1,
			});

			// if (response.data.pageInfo.totalResults > 0) {
			// console.log(response);
			if (response) {
				liveSubscriptions = liveSubscriptions.concat(response.data.items);
			}
		}

		console.log('listing live subscriptions...');
		for (let channel of liveSubscriptions) {
			console.log(channel.snippet.title);
		}
		console.log('done listing live subscriptions');
		*/

		
	} else {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Livestream Schedule</title></head>
        <body>
          <h1>Log in to view dashboard</h1>
          <a href="/auth">Sign in with Google</a>
        </body>
      </html>
    `);
	}
}); 

app.get('/', (req, res) => {
	res.redirect('/dashboard');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});
