# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [2.21.2](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.21.1...outdoors-sports-map-v2.21.2) (2026-12-26)


### Bug Fixes

* Keep the language when searching from the map view ([d5f2d2e](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/d5f2d2ef7b5eadb40296599ef8c2ed00f6bf3aff))
* Resolve mixed seasonal and regular sources consistently ([998492d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/998492def639ea24d6a8d3f6556c689bb4b6a0f2))
* Resolve Sonar findings ([563849b](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/563849bc4433b50e3d1b79de087c4d20921ba402))


### Performance Improvements

* Fetch unit pages in parallel ([a9196a5](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a9196a5c443ec395ade82e1031bd272c021ff3da))

## [2.21.1](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.21.0...outdoors-sports-map-v2.21.1) (2026-11-16)


### Bug Fixes

* Add default API URL argument for sitemap generation ([954d436](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/954d4362c780d15df688ce5388678865a80d1e2e))

## [2.21.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.20.2...outdoors-sports-map-v2.21.0) (2026-11-13)


### Features

* Add runtime configuration and adopt shared Docker images ([8fb0aae](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/8fb0aaea855629b966f34880462c397f9ceef725))
* Proxy Digitransit requests through Nginx ([90e8601](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/90e8601311dfe1a3df08b0122bd0545f11b77bf7))

## [2.20.2](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.20.1...outdoors-sports-map-v2.20.2) (2026-11-10)


### Bug Fixes

* Handle double-slash pathnames ([f699304](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/f6993045a81df6521b44402c5630a532f393c1d1))


### Dependencies

* Remove outdated dependency overrides ([baa3d05](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/baa3d05155a2126bb36a1634074f07c2f2efc836))
* Update [@humanfs](https://github.com/humanfs) packages ([887f3be](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/887f3be326f302985cc984274c2e9613bb117980))
* Update brace-expansion to version 1.1.21 ([db88dbe](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/db88dbe624e83f543e6229b7d14bae85bcface52))
* Update fflate to version 0.8.3 ([6629288](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/6629288302d83f9b1144f344decf191e1b0ece5b))
* Update glob to version 14.0.2 ([50535c6](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/50535c67a43fb5dde3eaf48081d29aa251542293))
* Update js-yaml to version 4.3.2 ([f2e63f5](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/f2e63f5bc603561605d26dfec56b0596b2d2cfa3))
* Update minimatch overrides in lockfiles to version 11.0.1 ([29fa565](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/29fa5656ed6347ae421431abbea386be5d0a3035))
* Update pnpm to version 11.28.11 in Dockerfile and package.json ([b2d2434](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/b2d24347834ff3ad3252d5e39f364c5db6b851bf))
* Update postcss-selector-parser to version 6.1.5 ([052c854](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/052c85457baa86f8743371fb60d60e5f50eaa8ab))
* Update source-map-js to version 1.2.2 in lockfiles ([1c6e8f6](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/1c6e8f68043575e77c3b12ebbdae768639189672))
* Update vitest and related packages to version 4.1.12 ([9582a60](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/9582a60296417449a5bc9e99fff1f36184942354))
* Update zod to version 4.6.6 ([cc90ade](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/cc90ade36f95dfbb4fe3a70f1682b5d3160f7d4c))

## [2.20.1](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.20.0...outdoors-sports-map-v2.20.1) (2026-11-09)


### Bug Fixes

* Add null checks for localStorage access ([b0703b1](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/b0703b16a6362b4dffa8163b2d885a12770f3219))

## [2.20.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.19.0...outdoors-sports-map-v2.20.0) (2026-09-28)


### Features

* Filter embedded maps by city ([e8104d0](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/e8104d0945b137655efc5876c422e9ea6c8cb5a4))
* Select embed unit from map clicks ([b3aa43f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/b3aa43fd2585253886318d930ea7dbc0fc5ea1cb))

## [2.19.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.18.0...outdoors-sports-map-v2.19.0) (2026-09-22)


### Features

* **app:** Wire the embed tool into the app shell ([bbc412b](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/bbc412b2915306e1bc3ec22f1eb5d3137d9076c6))
* **common/components:** Add reusable CloseButton component ([2743769](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/2743769b20e3dfec6c087d488d8784f15d125f2d))
* **embed:** Build the embed domain ([ae7b139](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/ae7b1392316f8914336632f3d848d044e1246c97))
* **i18n:** Add translation keys for the embed tool ([dd8d074](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/dd8d074a1f1f3a91b5b47e450b960492e010f830))
* **sentry:** Add Cloud Sentry error tracking, tracing and profiling ([7dacf0c](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/7dacf0cb17ba96be987dd9a8ab64474858ff69f4))
* **unit:** Pull SportServices map into unitConstants ([3462639](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/34626394d89ed6fd19d3ab7f7f8793ee4bdfd0ac))
* Upgrade application to React 19 ([38a7bd3](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/38a7bd3a4d2d8e4efcfdfbf08daa183aec89b130))


### Bug Fixes

* **a11y:** Remove external prop from links inside &lt;p&gt; elements ([8d6dd52](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/8d6dd52982b577133def739556551ca682b393cc))
* Enhance copy button styling in CopyRow component ([ff606af](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/ff606afa7f27357c5148a1609476c4b8ea81044b))
* Install libatomic for pnpm in Node 24 image ([2abf06d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/2abf06d8cf4762150223af60b2cc5563a0f046dd))

## [2.18.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.17.0...outdoors-sports-map-v2.18.0) (2026-07-21)


### Features

* Show live water quality only when the data is fresh ([4f7bebf](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/4f7bebf63ca93d000a4b711fcc7376998af957dd))


### Bug Fixes

* Correct button label toggle logic in ApplicationHeader ([56f8d63](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/56f8d63de4f64788185a72ef2477a01d3686f006))

## [2.17.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.16.0...outdoors-sports-map-v2.17.0) (2026-06-12)


### Features

* Enhance accessibility statement links to open in new tab ([dbffdc9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/dbffdc900861ef7d1df545b1dc7164e6d00b2019))

## [2.16.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.15.0...outdoors-sports-map-v2.16.0) (2026-06-12)


### Features

* Update accessibility statement ([12a3048](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/12a3048135bfdf1b0f4c65e33e1666da6933461d))

## [2.15.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.14.0...outdoors-sports-map-v2.15.0) (2026-06-10)


### Features

* Support numeric temperature observation values ([b140153](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/b1401537762272d5d804c220a17b9c9ed9fe5483))

## [2.14.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.13.0...outdoors-sports-map-v2.14.0) (2026-06-10)


### Features

* Support measured water temperature with sensor fallback ([a3ad41c](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a3ad41c3fda777be9fae27cc374ca4a4b8d71720))
* Support UIras water temperature fallback ([a5ccadf](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a5ccadfa96aa189541ad452e0d2f19c8358f341c))


### Bug Fixes

* **feedback:** Re-add explanation for the asterisk (*) marker ([7db6df0](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/7db6df027282111252de0086d8bdfdad104367df))
* Update map button text ([af549d9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/af549d9c91a2c7c2b1e7a78e476cc32f8f73d4a9))

## [2.13.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.12.0...outdoors-sports-map-v2.13.0) (2026-06-03)


### Features

* Add accessibility label to sort dropdown ([#324](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/324)) ([131d2f5](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/131d2f5ae6488ff50af3398356294b8d24c84f16))
* Add elevation stats and improve height profile accessibility ([#323](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/323)) ([9b2eca7](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/9b2eca7847d0c0d6c6ba3a9fcc4310583f759130))
* **search:** Improve keyboard navigation for search results ([#321](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/321)) ([b8e5665](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/b8e56653d76783350331bba6e7d52623b8f37962))
* Show search result count above results list ([#330](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/330)) ([f32f718](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/f32f718fcb77dd309d1d063b504ad06791ab6ee5))
* Show success and error notifications after feedback submission ([#331](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/331)) ([06b39b1](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/06b39b1d0e0f796dace3ace827729cd8a4814d8d))


### Bug Fixes

* **a11y:** Remove aria-haspopup from filter buttons (WCAG 1.3.1) ([#333](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/333)) ([a8f35f9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a8f35f9807194be390834a078b73c087505a51fb))
* **a11y:** Remove redundant aria-expanded from toggle buttons ([#332](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/332)) ([f1e212f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/f1e212f6fbe617f8a1562bf01034c6bd973b01e6))
* Clarify route guide link text to reference HSL route guide explicitly ([#334](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/334)) ([d6efd1f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/d6efd1f8a0e0ad526e3bce997479c12a9cbdfa7d))
* Explain asterisk meaning in feedback form (WCAG 3.3.2) ([#329](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/329)) ([54fd5e9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/54fd5e9c17dd7b4f00b77a0193010f379b10c5ce))
* Move focus to search results heading after search ([#325](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/325)) ([516f850](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/516f8504063c669ca5082242f801cfbac39c3965))
* Resolve yarn install invariant violation for vite/vitest ([e005b24](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/e005b2410041700c3c38d6bf7d23859d8a2744da))
* **search:** Implement WCAG 4.1.2 combobox ARIA pattern for search field ([#326](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/326)) ([8b9f512](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/8b9f51274235a15e5452dfed8e4692252effe0f2))
* Sync page language with active language for accessibility users ([#322](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/322)) ([2edcd67](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/2edcd6774056d70fa1c8e6c206910257a56a475a))
* Update map control aria-labels on language change ([#328](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/328)) ([41c11cc](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/41c11cc45c3ed67006b417338dc8135184bd5207))

## [2.12.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.11.1...outdoors-sports-map-v2.12.0) (2026-03-23)


### Features

* Add env flag to bypass season filtering ([0198293](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/01982938e77ee92ee06463f043d484e8eb7f1b3e))


### Bug Fixes

* Avoid API gateway timeouts by fetching units in paginated chunks ([5fc028d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/5fc028dc8c86c216b85c41b60fc8f4ce427a627a))
* Pipeline refactor ([#312](https://github.com/City-of-Helsinki/outdoors-sports-map/issues/312)) ([175aeba](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/175aebae2e2a726c941a24e68a26c4acb970ea1c))

## [2.11.1](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.11.0...outdoors-sports-map-v2.11.1) (2026-02-11)


### Bug Fixes

* Ensure locate button accesses current map ref ([6c0ea1d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/6c0ea1d5e6719a8020370b410c46822f815a7e6f))

## [2.11.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.10.0...outdoors-sports-map-v2.11.0) (2026-01-27)


### Features

* Show valid condition label for selected unit ([ef20d42](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/ef20d42f69a44a59f3bd76b8ba15384e57da9aef))

## [2.10.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.9.0...outdoors-sports-map-v2.10.0) (2026-01-23)


### Features

* Disable automatic condition updates for sledding units ([3124d38](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/3124d38825dca8e0e3a9faa2fe7696a4ccdea5a6))

## [2.9.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.8.0...outdoors-sports-map-v2.9.0) (2026-01-19)


### Features

* Add ESLint integration to Vite development server ([28071fd](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/28071fd17be85ee47a266c61e8e8406877aee861))
* Clean up unused dependencies and flow scripts ([5ec4b2b](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/5ec4b2bb34d5738ce9fdddc767bb9aae773c5e74))
* Implement service-specific unit data architecture with loading states ([62f2a27](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/62f2a27f68c787fe08984613e8890b44ff0e7cc1))
* Improve suggestion visibility logic in SearchContainer ([5ce1d8a](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/5ce1d8a6906b8c728c1030e71329be5b7fc60520))
* Migrate from Create React App to Vite ([876c20f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/876c20f2ee575e9bce5c0e8cb337a1555fb8f28a))
* Migrate from react-scripts to custom ESLint config ([147a0be](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/147a0be3f869f99255fa74fb11c547510d61da56))
* Modernize TypeScript configuration ([5c799db](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/5c799dbabfcc51917daab63dceec0f6f855756a8))
* Replace moment.js with date-fns ([dea0390](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/dea0390b0e8078261d41b9ff705b6e1fd9ad559d))
* Switch to SWC compiler for faster builds ([29bb7b9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/29bb7b93a79a1fdf2dd870781ec748cb51208470))


### Bug Fixes

* Add security vulnerability resolutions ([23a2b0f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/23a2b0f054f970905dff4190355ebbe327f436c6))
* Add TypeScript support for @testing-library/jest-dom matchers in Vitest ([db9e1c2](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/db9e1c2e1fe14bf39e49a41d3d7dc7eb8e3100bf))
* Configure Vitest coverage for SonarQube integration ([0dbbcd2](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/0dbbcd223c7b50e2045d493b10dc3a969f4244a0))
* Convert Vitest config from callback to static config ([9f74734](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/9f74734afef2e94ea228a4c7039013d1146ce365))
* Disable ESLint plugin during production builds ([afecec9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/afecec966b2b0f7240673f1aea9c16fb66f1599c))
* Load dotenv before importing app constants in sitemap script ([a6ca78f](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a6ca78fdb49fe505309cdc155f741bb4a86d16b7))
* Move marker assets from src to public directory for Vite builds ([0a9d9dd](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/0a9d9dd1a75911dc6b991abf15a6aae6405efd1c))
* Prevent incognito mode crashes with dynamic loading ([92be6ae](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/92be6ae8d1c71f8a73f4014a54d38317502f3147))
* Resolve SonarQube code quality issues ([3326ee4](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/3326ee431064f80474794b3c6749c732ba865160))
* Resolve vite build issues in docker ([9c9ff94](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/9c9ff94fc40f0167c4615d067fcc888bb1631586))
* Update references from master to main branch in review pipeline configuration ([3dcd20c](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/3dcd20c6b71b9cb2dfc9d9d74ea80cbe9b24a58c))


### Performance Improvements

* Enable modern Sass API for improved SCSS compilation ([0c5b0cb](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/0c5b0cb9b5da8019b7e6405f664d85655761cd63))
* Implement service-specific unit fetching with seasonal fallback ([a645634](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a6456342df6c388334a31ad7ce8a3209bb4470bc))
* Optimize single unit data fetching with RTK Query ([e420e64](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/e420e64f07affc8b6fa0e77fec8542042a42b6a1))

## [2.8.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.7.0...outdoors-sports-map-v2.8.0) (2026-01-13)


### Features

* Add 404 error page ([29dcd55](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/29dcd55ddf631f28ae6fb6cc82763ca746b24607))

## [2.7.0](https://github.com/City-of-Helsinki/outdoors-sports-map/compare/outdoors-sports-map-v2.6.0...outdoors-sports-map-v2.7.0) (2026-01-12)


### Features

* Add 'no results' message for empty search results in multiple languages ([8b316dd](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/8b316dda72ee9ca120e2fa22f3d126699d8572cf))
* Add custom active logic to filter options for enhanced selection handling ([4c2acde](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/4c2acde7b5b99f19a585148c5d8b2d7193aa5b43))
* Add rounded corners to unit filters and update styles for consistency ([3ce7ef2](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/3ce7ef2f357f8437e12de4d82a29aa82409ea285))
* Add sledding marker images and SVGs for satisfactory and warning states ([9f7af62](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/9f7af62d057e8eb1363ba2a47c1d0b19371da951))
* Add support for helsinki maptiles ([cc50c78](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/cc50c78022b5bceaa4cfe185de2f0a87341e824a))
* Add testing for SearchSuggestions component ([8b65318](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/8b653184e62e858c4ff185129e38ca51233e263e))
* Apply Readonly type to component props for improved type safety ([0523c60](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/0523c605fa8e499997ccf23ce2b8dc4f2f127279))
* Enhance height profile control buttons with SVG icons and improved styles ([cc71575](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/cc71575b4abe5a3ec32cfdd9802f80d8664a954e))
* Enhance layout and responsiveness by adding dynamic header and footer height handling ([47d1d78](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/47d1d785802d1280f16d164951b9d444c488e67e))
* Enhance layout and styling of UnitBrowserFilterSection with new divider and paddings ([babfd7b](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/babfd7bfec13c91aacc37332c73d1673daea028a))
* Enhance search functionality with improved keyboard navigation and styling ([3487e72](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/3487e72fbb39470b6b7f6cbe0260aff615f1cc3b))
* Enhance search suggestions behavior by preventing blur close on interaction ([6475d89](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/6475d891b4fa4fed90583581b777fcb938b1509d))
* Ensure consistent flex behavior for unit marker and open elements ([104bc0d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/104bc0d0bfc5eda382f16ae5a4d0cd86c3f4a574))
* Implement dynamic positioning for search suggestions menu ([2225b7e](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/2225b7e6de855d5ce37cb35e4211dcb2523ae74d))
* Improve address formatting in getAddressToDisplay function ([e9157cc](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/e9157cc19531ddec7f80a594cc7cfa3fbc852785))
* Improve loading component layout and add z-index to SearchBar loading spinner ([366fb49](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/366fb49e779789f74efecc71c04668ba10361b48))
* Improve search result list styling and user experience ([6b0ef38](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/6b0ef3871713a786f8e4cbdd3afa0a2a7a7d07e7))
* Improve SearchContainer tests with helper functions and real components ([53d495a](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/53d495a015506b458265f7b42f6080621d44e707))
* Modernize Unit Details component with HDS components and improved UX ([1de3805](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/1de38051aa70533832111a7d7966329c4b0faf54))
* Refactor address bar to use Tag component and improve styling ([2eb9d7d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/2eb9d7d059f2f54072a4783d1cafd60fb2910265))
* Refactor ApplicationHeader to use HDS Header and improve accessibility ([107f87d](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/107f87d005e374c085993733bdd335eb3c947ca1))
* Refactor header height handling in MapLayout and styles for improved responsiveness ([09f2a6e](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/09f2a6ef875d5e97fed3f7ec45a5d2ebb841def2))
* Remove margin adjustments from list-view items block for improved layout consistency ([a0dfb2e](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/a0dfb2e3002424f24cffaf051fd6a0385cbe898d))
* Replace SimpleLanguageOptions with LanguageSelector for improved language selection ([c2cf6b6](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/c2cf6b69f12e4dd10e0977f6bac0bd53bf9c7344))
* Replace SMIcon with HDS IconAngleDown and enhance dropdown styling ([92ad18e](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/92ad18ebb492434086dcf931cbc4339cf63da0a0))
* Update INFO_MODAL content for sledding slope status ([5f5494a](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/5f5494a45fe7644f2a5e48648a3e2d90bf864795))
* Update INFO_MODAL content for sledding slope status ([ec22e34](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/ec22e344012a921928d2be48acd31ef4ab43b419))
* Update UI variables and enhance accessibility for action buttons ([283bca9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/283bca92d71db6f21fbd96f4f173c0886e5f6738))
* Update water quality display with improved styling and semantic tags ([d88b993](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/d88b993ad643f5e5eac05a41dc87f854bb5c197b))


### Bug Fixes

* Adjust padding for disabled search input and fine-tune loading spinner size ([1277cc9](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/1277cc9765ea2c581e4e3c334f1648b69fe62f5e))
* Fix aria label keys for outbound links in Finnish localization ([6bfbb11](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/6bfbb11391b8f6033463646790eabd2c64e763f3))
* Update focus outline styles for better accessibility and consistency ([18e9ecd](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/18e9ecd9ad6fda8f17df2ea26f144a79fb6ba575))
* Update OpenStreetMap copyright links to use HTTPS ([c3ca3f7](https://github.com/City-of-Helsinki/outdoors-sports-map/commit/c3ca3f7120e44bdd377a5ba8256dcabdf03dddb0))

## [Unreleased]

## [2.6.0] - 2025-05-28

## Added

-   [#268](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/268) Add swim warning marker
-   [#269](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/269) Add sledding to services
-   [#271](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/271) AppInfo updates

## Changed

-   [#270](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/270) Update texts

## [2.5.0] - 2024-12-05

## Added

-   [#265](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/265) Save units as favorites 

## Changed

-   [#264](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/264) Change unit sort default to condition

## Fixed

-   [#266](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/266) Validate currentLanguage in CookieConsent

## [2.4.0] - 2024-11-20

### Added

-   [#261](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/261) Heightprofile support for 3D-units

## [2.3.0] - 2024-06-14

### Added

-   [#252](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/252) Add possibility to hide/show home-container
-   [#253](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/253) Select route on map line geometry click

### Changed

-   [#251](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/251) Update Matomo-tracking to use DigiaIiris-service
-   [#254](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/254) Update map zooming
-   [#255](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/255) Update packages, use NodeJS v22 and Nginx v1.2.6

### Fixed

-   [#250](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/250) Fix address location

## [2.2.2] - 2024-01-09

### Added

-   [#238](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/238) Add HDS CookieConsent modal

### Changed

-   [#221](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/221) Use Platta / OpenShift and Azure DevOps pipelines
-   [#232](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/232) Use master as default Git-branch with builds

## [2.2.1] - 2023-05-29

### Changed

-   [#214](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/214) Update accessibility statements
-   Update feedback service code value
-   Update to use GitHub actions checkout V3

### Fixed

-   [#216](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/216) Fix info icon styles

## [2.2.0] - 2023-04-13

### Added

-   [#193](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/193) Add ice swimming places to map
-   [#194](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/194) Add water quality information to swimming places
-   [#197](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/197) Add parking information
-   [#201](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/201) Add outdoor services to map
-   [#202](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/202) Add unit additional information
-   [#205](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/205) Add default observation for ice swimming places and outdoor services
-   [#207](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/207) Zoom to unit when it is selected

### Changed

-   [#195](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/195) Update service info text
-   [#200](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/200) Display only season sports
-   [#204](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/204) Utilize Digitransit API Key

## [2.1.0] - 2023-01-10

### Changed

-   [#185](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/185) Add sport specification filtering and visualize different skiing styles in detail view
-   [#186](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/186) Automatic satisfactory/unknown observation status

## [2.0.1] - 2022-12-20

### Fixed

-   [#181](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/181) Fix missing notice text by updating allowedElements in ReactMarkdown

## [2.0.0] - 2022-12-15

### Changed

-   [#170](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/170) Upgrade React to 17.x with related application packages and move to using Node 18 LTS

### Fixed

-   [#172](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/172) Missing www value in connections causes the frontend to fail
-   [#173](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/173) Application throws error to browsers console when ski map route is clicked
-   [#176](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/176) Freetext-search gives JS-error occasionally
-   [#178](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/178) Search suggestions give JS-error occasionally
-   [#179](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/179) Duplicate keys in search suggestions

## [1.6.1] - 2022-10-21

### Changed

-   Use only season specific sport services to improve service performance

## [1.6.0] - 2022-09-14

### Added

-   [#140](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/140) Show controlled information for beaches/swimming places
-   [#141](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/141) Show heating information
-   [#142](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/142) Show lighting information
-   [#143](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/143) Show dressing room information
-   [#145](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/145) Accessible colors for unusable units
-   [#146](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/146) Expandable unit details on mobile devices
-   [#147](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/147) Dynamic App wide notifications


### Changed

-   Bump terser to 4.8.1
-   Bump moment to 2.29.4
-   Bump shell-quote to 1.7.3

### Fixed

-   Filter out empty unit suggestions

## [1.5.2] - 2022-06-03

### Changed

-   Increase Kubernetes CPU limit
-   Replace node-sass with sass
-   Minor-package updates

## [1.5.1] - 2022-06-01

### Fixed

-   Notification language support for Microsoft Edge- and Safari-browsers

## [1.5.0] - 2022-05-30

### Added

-   Notification title that can be configured with environment
-   Add extra url support for unit details

### Changed

-   Update Servicemap link texts

## [1.4.1] - 2022-05-17

### Changed

-   Kubernetes CPU limit

## [1.4.0] - 2022-02-10

### Added

-   Ski track related additional information from new extra field
-   Notification that can be configured with environment

### Changed

-   Update about dialog text

## [1.3.0] - 2021-11-10

### Added

-   Accessibility statements

## [1.2.1] - 2021-06-23

### Fixed

-   [#99](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/99) Feedback form always failing to send feedback

## [1.2.0] - 2021-06-22

### Added

-   [#80](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/80) Robots.txt file
-   [#83](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/83) Language in url
-   [#91](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/91) Unit names as slugs to unit urls
-   [#93](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/93) Sitemap generation for production build

### Changed

-   Upgrade React and its related dependencies from 15.x to 16.x
-   [#84](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/84) Use create-react-app tool chain
-   [#87](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/87) Meta tags to be more descriptive
-   [#88](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/88) From flow to typescript
-   [#89](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/89) [Accessibility] Make map contents easier to skip for screen reader and keyboard users
-   [#90](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/90) [Accessibility] Change implementation of about and feedback modals to be inline with accessibility standards

### Fixed

-   [#78](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/78) [Accessibility] Capturing focus to the middle of the page when opening the details of an unit
-   [#82](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/82) [Accessibility] Language controls being hard to reach with keyboard and screen readers
-   [#92](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/92) Base map not respecting application language

## [1.1.6] - 2021-02-16

### Changed

-   [#73](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/73) Preserve zoom level when opening unit on mobile (@vaahtokarkki)

### Fixed

-   [#73](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/73) Mobile unit focus hiding point of interest under unit modal (@vaahtokarkki)
-   [#28](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/28) Fix links to repo (@hugovk)

## [1.1.5] - 2021-02-08

### Added

-   [#67](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/67) Link to palvelukartta in unit details view

### Fixed

-   [#49](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/49) [Accessibility] Fix insufficient labels on sub menus
-   [#51](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/51) [Accessibility] Fix unreachable show more link
-   [#52](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/52) [Accessibility] Add unique titles to pages
-   [#53](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/53) [Accessibility] Fix insufficient contrast in primary color
-   [#54](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/54) [Accessibility] Fix current address not read by screen readers
-   [#56](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/56) [Accessibility] Fix sub menu options not being usable with screen reader or keyboard
-   [#55](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/55) [Accessibility] Fix search returning nothing with an empty search
-   [#58](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/58) [Accessibility] Add missing search landmark
-   [#58](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/58) [Accessibility] Fix service info button for keyboard and screen reader users
-   [#59](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/59) [Accessibility] Add contentinfo landmark
-   [#61](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/61) [Accessibility] Hide map markers from some screen reader navigation approaches so that the application is easier to browse through

## [1.1.4] - 2021-01-28

Nothing changed. Release was made to move the service onto new infrastructure.

## [1.1.3] - 2021-01-05

### Changed

-   [#34](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/34) Run tests in GitHub
-   [#37](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/34) Use prettier to format project
-   [#45](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/45) Show all opening hours
-   [#47](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/47) Use icon instead of tooltip for outbound link

### Fixed

-   [#36](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/36) [Accessibility] HTML document language is now synced with application language
-   [#36](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/36) [Accessibility] Language toggles now have the correct lang attribute
-   [#38](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/38) [Accessibility] Make unit modal closable with keyboard
-   [#39](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/39) [Accessibility] Add text label to unit modal close link
-   [#40](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/40) [Accessibility] Info button not reachable with keyboard
-   [#41](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/41) [Accessibility] Make search button accessible with keyboard and move it after the search field
-   [#43](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/43) [Accessibility] Add accessible names to map and list buttons
-   [#44](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/44) [Accessibility] Warn when links open a new window
-   [#42](https://github.com/City-of-Helsinki/outdoors-sports-map/pull/42) [Accessibility] Add jump link
