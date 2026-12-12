// A local stand-in for the google-play-scraper package, used through PLAY_SCRAPER_MODULE so tests
// never depend on Google being reachable. Same surface the app uses: app, reviews, search, sort.
const APPS = {
  "com.spotify.music": { title: "Spotify: Music and Podcasts", developer: "Spotify AB", score: 4.4, ratings: 31000000, version: "9.0.1", free: true },
  "com.netflix.mediaclient": { title: "Netflix", developer: "Netflix, Inc.", score: 4.2, ratings: 15000000, version: "8.1.0", free: true },
  "com.google.android.youtube": { title: "YouTube", developer: "Google LLC", score: 4.3, ratings: 160000000, version: "19.2.3", free: true },
};
const full = (appId) => ({
  appId, icon: `https://example.test/${appId}.png`, updated: Date.parse("2026-11-01T10:00:00Z"),
  recentChanges: "Bug fixes and improvements.", screenshots: ["https://example.test/s1.png", "https://example.test/s2.png"],
  description: "A stub listing.", genre: "Entertainment", ...APPS[appId],
});
const notFound = () => Object.assign(new Error("App not found (404)"), { status: 404 });

const gplay = {
  sort: { NEWEST: 2, RATING: 3, HELPFULNESS: 1 },
  async app({ appId }) { if (!APPS[appId]) throw notFound(); return full(appId); },
  async reviews({ appId }) {
    if (!APPS[appId]) throw notFound();
    const data = Array.from({ length: 15 }, (_, i) => ({
      id: `${appId}-r${i}`, userName: `User ${i}`, score: (i % 5) + 1, title: "", text: `Review number ${i} for ${appId}`,
      date: new Date(Date.UTC(2026, 10, 1 + i)).toISOString(), version: "9.0.1", thumbsUp: i, replyText: null,
    }));
    return { data, nextPaginationToken: null };
  },
  async search({ term }) {
    return Object.keys(APPS).filter((id) => APPS[id].title.toLowerCase().includes(String(term).toLowerCase().split(" ")[0])).map(full);
  },
};
export default gplay;
