/* Every page with an address of its own. The app reads it to open the right
   page and to name the browser tab; the build (vite.config.js) reads it to
   write one small HTML file per page, so a shared link shows that page's own
   title, words and picture, and to write the sitemap. */
export const SITE = "https://deekshasatapathy.com";
export const NAME = "Deeksha Satapathy";

export const PAGES = [
  { path: "/", title: `${NAME} · Design Engineer` }, // its words and picture are in index.html
  { path: "/work", title: "Tools I have designed", image: "work", description: "Border Wallets, Tookitaki, Aurora and Podcaster: products designed by Deeksha Satapathy." },
  { path: "/work/brands", title: "Brands I have worked on", image: "brands", description: "Websites and brand identities for Nexion, Thoughtculture, Black Lotus, Raya and more." },
  { path: "/work/games", title: "Games out of my passion", image: "games", description: "Saveana, The Town and Vantera: games made as a side passion." },
  { path: "/writing", title: "Articles I have written", image: "writing", description: "Notes and essays on design, product and Bitcoin." },
  { path: "/work/border-wallets", title: "Border Wallets", image: "border-wallets", description: "Making a serious Bitcoin security tool feel calm enough to trust. A case study." },
  { path: "/work/aurora", title: "Aurora", image: "aurora", description: "Designing how Bitcoin gets shared, not just sent. A case study." },
  { path: "/work/podcaster", title: "Podcaster", image: "podcaster", description: "A podcast app that pays everyone behind the show. A case study." },
  { path: "/work/vyomaan", title: "Vyomaan", image: "vyomaan", description: "A modern home for outdoor air quality research at IIT Delhi. A case study." },
  { path: "/work/fedi", title: "Fedi", image: "fedi", description: "Designing human-first onboarding for a Bitcoin wallet. A case study." },
  { path: "/writing/the-raven", title: "The Raven", image: "the-raven", description: "A debut short story." },
];

export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const tidy = (path) => path.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
export const tabTitle = (path, name) => {
  const title = PAGES.find((p) => p.path === path)?.title || name;
  return !title || path === "/" ? PAGES[0].title : `${title} · ${NAME}`;
};

/* what is on screen, as an address, and back again */
const TABS = { tool: "/work", site: "/work/brands", game: "/work/games", articles: "/writing" };
export function toPath({ view, tab, project, article }) {
  if (project) return `/work/${project.id}`;
  if (article) return `/writing/${slug(article.title)}`;
  if (view === "about") return "/";
  return view === "writing" ? TABS.articles : TABS[tab] || TABS.tool;
}
export function fromPath(path, { projects, writing, tabOf }) {
  const at = tidy(path), tab = Object.keys(TABS).find((k) => TABS[k] === at);
  if (tab) return { view: "work", tab, project: null, article: null };
  const [, root, id] = at.split("/");
  const project = root === "work" && projects.find((p) => p.id === id && !p.href);
  if (project) return { view: "work", tab: project.unlisted ? "articles" : tabOf(project), project, article: null };
  const article = root === "writing" && writing.find((w) => slug(w.title) === id);
  if (article) return { view: "work", tab: "articles", project: null, article };
  return { view: "about", tab: "tool", project: null, article: null };
}
