// Today's round, from the server (worker/index.js). Its answers come with it, so they can be read in the browser's tools,
// but later rounds never leave the server.

async function load() {
  const response = await fetch('/api/round', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Round request failed: ${response.status}`);
  return response.json();
}

function explain() {
  document.getElementById('panel').innerHTML = `
    <h2>Today’s round didn’t load</h2>
    <p>Check your connection, then try again.</p>
    <button class="go" id="retry">Try again</button>`;
  document.getElementById('retry').onclick = () => location.reload();
}

/** Modules that import this wait for it, so the game starts once the round is here. */
export const round = await load().catch((e) => {
  explain();
  throw e;
});

/** Reloads if a new round has started since this one loaded. Phones can keep a tab open for days. */
export async function refresh() {
  const latest = await load().catch(() => null);
  if (latest && latest.id !== round.id) location.reload();
}
