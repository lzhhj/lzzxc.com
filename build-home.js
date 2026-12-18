const fs = require('fs');
const data = JSON.parse(fs.readFileSync('do-not-cite.json', 'utf8'));
const order = ['flash-news', 'bike-maintenance', 'cycling-gear', 'road-cycling', 'mountain-biking', 'bike-culture', 'cycling-tales', 'e-bikes-commuting', 'gravel-riding', 'bike-touring-bikepacking', 'indoor-training', 'cycling-nutrition'];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let html = '';
for (const slug of order) {
  const c = data[slug];
  html += '<section class="home-cat-block" id="cat-' + slug + '">';
  html += '<div class="home-cat-heading"><div class="blogsy-divider-heading divider-style-0 home-cat-title"> <div class="divider divider-1"></div> <div class="divider divider-2"></div> <h2 class="title"> <span class="title-inner"> <span class="title-text"><a href="/category/' + slug + '/">' + esc(c.name) + '</a></span> </span> </h2> <div class="divider divider-3"></div> <div class="divider divider-4"></div> </div><a class="home-cat-more" href="/category/' + slug + '/">View All &raquo;</a></div>';
  html += '<div class="home-cat-grid">';
  for (const a of c.articles) {
    html += '<article class="home-cat-card">';
    html += '<h3 class="home-cat-article-title"><a href="' + a.url + '/">' + esc(a.title) + '</a></h3>';
    html += '<p class="home-cat-excerpt">' + esc(a.excerpt) + '</p>';
    html += '</article>';
  }
  html += '</div>';
  html += '</section>';
}

const CUSTOM_CSS = `<style id="home-cat-blocks-css">
.home-cat-block{margin-bottom:40px}
.home-cat-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px;padding-bottom:10px;border-bottom:2px solid var(--theme-border-color,#e1e8ed)}
.home-cat-title{flex-shrink:0}
.home-cat-title .title .title-text a{color:var(--theme-headings-color,#192a3d);text-decoration:none;font-size:20px;font-weight:700}
.home-cat-title .title .title-text a:hover{color:var(--theme-link-initial-color,#2872fa)}
.home-cat-more{font-size:14px;font-weight:600;color:var(--theme-link-initial-color,#2872fa);text-decoration:none;white-space:nowrap}
.home-cat-more:hover{text-decoration:underline}
.home-cat-grid{display:grid;grid-template-columns:repeat(3,1fr);column-gap:16px;row-gap:20px}
.home-cat-card{background:var(--theme-palette-color-8,#fff);border:1px solid var(--theme-border-color,#e1e8ed);border-radius:12px;padding:16px 14px;transition:transform .2s ease,box-shadow .2s ease}
.home-cat-card:hover{transform:translateY(-4px);box-shadow:0 10px 24px rgba(34,56,101,.08)}
.home-cat-article-title{margin:0 0 10px;font-size:14px;line-height:1.4;font-weight:600}
.home-cat-article-title a{color:var(--theme-headings-color,#192a3d);text-decoration:none}
.home-cat-article-title a:hover{color:var(--theme-link-initial-color,#2872fa)}
.home-cat-excerpt{margin:0;font-size:12.5px;line-height:1.6;color:#5a6b7b}
@media (max-width:767px){.home-cat-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:480px){.home-cat-grid{grid-template-columns:1fr}}
</style>`;

const SIDEBAR = `<aside class="sidebar-container sticky "> <div class="sidebar-container-inner wp-sidebar"> <div id="block-29" class="widget_block blogsy-sidebar-widget card-layout-w" data-aos="fade-up"><div class="blogsy-divider-heading divider-style-0 pt-mb-1"> <div class="divider divider-1"></div> <div class="divider divider-2"></div> <h4 class="title"> <span class="title-inner"> <span class="title-text">Categories</span> </span> </h4> <div class="divider divider-3"></div> <div class="divider divider-4"></div> </div><div class="wp-widget-group__inner-blocks"><ul class="wp-block-categories-list wp-block-categories-taxonomy-category wp-block-categories">	<li class="cat-item cat-item-1"><a href="/category/bike-culture/">Bike Culture</a>
</li> <li class="cat-item cat-item-2"><a href="/category/bike-maintenance/">Bike Maintenance</a>
</li> <li class="cat-item cat-item-3"><a href="/category/cycling-gear/">Cycling Gear</a>
</li> <li class="cat-item cat-item-210"><a href="/category/cycling-tales/">Cycling Tales</a>
</li> <li class="cat-item cat-item-288"><a href="/category/flash-news/">Flash News</a>
</li> <li class="cat-item cat-item-5"><a href="/category/mountain-biking/">Mountain Biking</a>
</li> <li class="cat-item cat-item-4"><a href="/category/road-cycling/">Road Cycling</a>
</li>
</ul></div></div><div id="block-28" class="widget_block blogsy-sidebar-widget card-layout-w" data-aos="fade-up"><div class="blogsy-divider-heading divider-style-0 pt-mb-1"> <div class="divider divider-1"></div> <div class="divider divider-2"></div> <h4 class="title"> <span class="title-inner"> <span class="title-text">Recent Posts</span> </span> </h4> <div class="divider divider-3"></div> <div class="divider divider-4"></div> </div><div class="wp-widget-group__inner-blocks">
<div class="wp-block-group has-global-padding is-layout-constrained wp-block-group-is-layout-constrained"><ul class="wp-block-latest-posts__list wp-block-latest-posts is-layout-flow wp-block-latest-posts-is-layout-flow"><li><a class="wp-block-latest-posts__post-title" href="/2026/12/08/zwift-rolls-out-wild-isles-map-expansion-for-watopia-ahead-of-indoor-training-season/">Zwift Rolls Out Wild Isles Map Expansion for Watopia Ahead of Indoor Training Season</a></li>
<li><a class="wp-block-latest-posts__post-title" href="/2026/12/08/selwyns-handcrafted-steel-trail-bike-exceptional-craftsmanship-with-an-unusual-purchase-requirement/">Selwyn&#8217;s Handcrafted Steel Trail Bike: Exceptional Craftsmanship With an Unusual Purchase Requirement</a></li>
<li><a class="wp-block-latest-posts__post-title" href="/2026/12/01/bikeradar-podcast-now-available-to-watch-on-apple-podcasts/">BikeRadar Podcast Now Available to Watch on Apple Podcasts</a></li>
<li><a class="wp-block-latest-posts__post-title" href="/2026/12/01/tackling-my-first-200km-ride-lessons-from-the-longest-journey-on-two-wheels/">Tackling My First 200km Ride: Lessons from the Longest Journey on Two Wheels</a></li>
<li><a class="wp-block-latest-posts__post-title" href="/2026/12/01/teenager-ezra-bateman-clocks-fastest-time-at-british-national-hill-climb-championships/">Teenager Ezra Bateman Clocks Fastest Time at British National Hill Climb Championships</a></li>
</ul></div>
</div></div></div> </aside>`;

const newInner = CUSTOM_CSS +
  '\n<div class="content-wrapper"><div class="pt-container"><div class="pt-row page-content-wrapper sidebar-right"><div class="content-container archive-content-container"><div class="home-cat-container">' + html + '</div></div>' + SIDEBAR + '</div></div></div>';

let s = fs.readFileSync('index.html', 'utf8');
const mainIdx = s.indexOf('<main id="main"');
const mainEnd = s.indexOf('</main>');
if (mainIdx < 0 || mainEnd < 0) { console.log('ERROR: main not found'); process.exit(1); }

const mainOpenEnd = s.indexOf('>', mainIdx) + 1;
const before = s.slice(0, mainOpenEnd);
const after = s.slice(mainEnd);

const newHtml = before + newInner + '\n' + after;
fs.writeFileSync('index.html', newHtml, 'utf8');
console.log('Done. new main inner length:', newInner.length);
console.log('old main span:', mainEnd - mainOpenEnd, '-> new:', newInner.length);
