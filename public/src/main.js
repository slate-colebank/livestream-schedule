// const CLIENT_ID = window.env.CLIENT_ID;
// const REDIRECT_URI = window.env.REDIRECT_URI;
// const SCOPES = 'https://www.googleapis.com/auth/youtube.readonly';

async function getConfig() {
	const res = await fetch('/config');
	return await res.json();
}

async function redirectToGoogleAuth() {


/*
	const config = await getConfig();
  const authEndpoint = 'https://accounts.google.com/o/oauth2/v2/auth';
  const params = new URLSearchParams({
    client_id: config.client_id,
    redirect_uri: config.redirect_uri,
    response_type: 'code',
    scope: config.scopes,
    include_granted_scopes: 'true',
  });
  window.location.href = `${authEndpoint}?${params}`;
*/
}

// Extract token from URL if it exists
function getAccessTokenFromUrl() {
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  return params.get("access_token");
}

//document.addEventListener("DOMContentLoaded", async () => {
/*
document.getElementById("signinBtn").addEventListener("click", () => {
	console.log('signin button pressed');
	redirectToGoogleAuth();
});
*/

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("yt_token");
  window.location.reload(); // reload page to trigger login again
});

