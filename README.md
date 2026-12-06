# 🔍 BuiltWith API

## Current API endpoints

Existing unversioned registry methods now use v2; explicit v2 aliases remain available. Registry JSON is an array with per-endpoint tools and discovery `Overview` objects.

Relationships requests return one page (up to 1000 records). Pass `next_page` as `PAGE` while `more_results` is true, keeping the lookup domain and IP option unchanged. `OFFSET` and `SKIP` are not supported. Bulk Domain retains its separate `/v23/domain/bulk` routes.

## Lists API

Filter technology lists by `ECOMMERCE_CATEGORY`, `PRIMARY_BUSINESS`, `BUSINESS_MODEL`, `TARGET_CUSTOMER`, and `CUSTOMER_SIZE`. For example, `TECH=Shopify&BUSINESS_MODEL=B2B&META=yes` returns matching Shopify sites with metadata. Pass each `NextOffset` back as `OFFSET` until it equals `END`, including after empty pages.

## Domain API

Domain metadata includes ranked `BusinessModel`, `TargetCustomer`, and `CustomerSize` arrays. Each entry has a `Name` and a `Likelihood` score from 0 to 100. Technology records include numeric `confidence` scores from 0 to 1. Full JSON responses include `Meta.company_reg`, an array of company registration records with string `type` and `number` fields; registration numbers preserve leading zeros. The array is empty when unavailable or metadata is excluded. See the [API reference](https://api.builtwith.com/llms.txt).

`builtwith-api` is a utility wrapper for the BuiltWith API suite. Find out what any website is built with! 🚀

## 📦 Installation

```
yarn add builtwith-api

or

npm install builtwith-api
```

⚡ Requires Node.js >= 18 (uses native `fetch`).

## ✨ Features

### 📄 Response Formats
- 🟢 JSON support
- 🟡 XML support
- 🔵 CSV support
- 🟣 TSV support (lists, relationships)
- ⚪ TXT support (lists only)

### 🛠️ APIs
| Method | Description |
|--------|-------------|
| 🆓 `free` | Free technology summary |
| 🌐 `domain` | Full domain technology lookup |
| 🔄 `change` | Technology additions and removals |
| 📋 `lists` | Sites using a technology |
| 🔗 `relationships` | Related domains |
| 🔑 `keywords` | Domain keyword extraction |
| 📈 `trends` | Technology adoption trends |
| 🏢 `companyToUrl` | Company name to domains |
| ⚡ `domainLive` | Live domain detection |
| 🛡️ `trust` | Trust & fraud signals |
| 🧾 `vat` | VAT, GST, and company registration numbers |
| 🧾 `vatTypes` | VAT registration type reference (no API key required) |
| 🏷️ `tags` | IP & attribute lookups |
| 💡 `recommendations` | Technology suggestions |
| ↪️ `redirects` | Redirect chain history |
| 🛒 `product` | E-commerce product search |
| 🔌 `mcpRegistry` | Search/browse the BuiltWith MCP registry (v1) of discovered remote MCP servers (no API credits) |
| 🔌 `mcpRegistryV2` | Search/browse the BuiltWith MCP registry (v2), with per-endpoint auth flags and first/last detected dates (no API credits) |
| 🔎 `vectorSearch` | Semantic technology/category search |
| 💬 `ask` | Natural language website list lookup |
| 🔐 `BuiltWith.agentAuthStart()` | Start Device-Code Authorization (no API key required) |
| 🔐 `BuiltWith.agentAuthToken(deviceCode)` | Poll for auth result and access token (no API key required) |

________________

## 🚀 How To Use

```js
const BuiltWith = require('builtwith-api')

// 🔐 Initialize with your API key
const builtwith = BuiltWith(process.env.YOUR_BUILTWITH_API_KEY, {
  responseFormat: 'json' // 'json' 'xml' 'csv' 'tsv' 'txt' (txt only for lists API)
})

const url = 'facebook.com'

// 🆓 Free lookup - quick summary
await builtwith.free(url)

// 🌐 Full domain analysis
await builtwith.domain(url, {
  // This will hide technology description, link, tag and category fields
  hideAll: false,
  // This will hide technology description and link fields (but keep tag and categories)
  hideDescriptionAndLinks: false,
  // This will only return technologies we consider to be live
  onlyLiveTechnologies: true,
  // No meta data (like address, names etc..) will be returned. Improves performance.
  noMetaData: true,
  // No attributes data will be returned
  noAttributeData: true,
  // No personally identifiable information will be returned
  noPII: true,
  // Filter by first detected date range (e.g. '2020-01-01-2024-12-31')
  firstDetectedRange: undefined,
  // Filter by last detected date range
  lastDetectedRange: undefined
})

// 🔄 Technology changes since a natural-language date
await builtwith.change(url)
await builtwith.change(['shopify.com', 'builtwith.com'], { since: 'last month' })

// 📋 List sites using a technology
const technology = 'Shopify'
// The name of a technology. Spaces automatically replaced with dashes (-).
await builtwith.lists(technology, {
  // Brings back meta data with the results, which includes names, titles, social links, addresses, emails, telephone numbers, traffic ranks etc.
  includeMetaData: true,
  business_model: 'B2B',
  // Require each result to also use these comma-separated technologies, maximum 16.
  otherTechs: 'Google-Analytics,Meta-Pixel',
  // Gets the next page of results - use the exact value from NextOffset in response. If the value of NextOffset is END there are no more results.
  offset: 'oQEwEnH2FJuIzeXOEk2T',
  // Gets live sites using the technology since a certain time, accepts dates and queries i.e. 30 Days Ago or Last January for example.
  since: '2016-01-20',
  // Attribute filters use number|operator. Operators: EQ, LT, LTE, GT, GTE. Filters are combined with AND.
  filters: {
    REVENUE: '100000|GT',
    SPEND: '100|GTE',
    EMPLOYEES: '50|GTE'
  }
})

// These methods are also available directly on require("builtwith-api") without a key.
// List valid filter IDs and display names (public JSON or XML)
await builtwith.ecommerceCategories()
await builtwith.primaryBusinesses()

// 🔗 Find related domains
await builtwith.relationships(url)

// 🔑 Multi-domain keyword lookup (up to 16 domains!)
const urls = ['hotelscombined.com', 'builtwith.com']
await builtwith.keywords(urls)

// 📈 Technology trends over time
await builtwith.trends(technology, {
  // Totals will be the closest to this date - providing the ability to get historical totals
  date: '2016-01-20'
})

// 🏢 Find a company's website
const companyName = 'Shell'
await builtwith.companyToUrl(companyName, {
  // Bring back domains in order of priority - the first result is generally the one we think the website is
  amount: 1,
  // Set the priority extension - if you know the country of the company supply the most likely TLD. i.e. for United Kingdom use 'uk'
  tld: 'com'
})

// ⚡ Live domain detection
await builtwith.domainLive(url)

// 🛡️ Trust & fraud detection
await builtwith.trust(url, {
  // If the words specified here are in the HTML of the website the result will have Stopwords set to true for LIVE lookups.
  words: 'medicine,masks',
  // Performs a live lookup of the website in question. This slows down the response. A result with a status of 'needLive' requires the LIVE option to determine if the website is suspect or not.
  live: false
})

// 🧾 VAT, GST, and company registration numbers
await builtwith.vat(url)

// 🧾 VAT registration type reference (no API key required)
await builtwith.vatTypes()

// 🔌 Search/browse the BuiltWith MCP registry (v1) of discovered remote MCP servers (no API credits)
await builtwith.mcpRegistry({ search: 'payments' })

// 🔌 Search/browse the BuiltWith MCP registry (v2), with per-endpoint auth flags and first/last detected dates (no API credits)
await builtwith.mcpRegistryV2({ search: 'payments' })

// 🏷️ Get domains related to IPs and site attributes. Use 'IP-1.2.3.4' format for IP lookups.
await builtwith.tags(url)

// 💡 Get technology recommendations for a domain
await builtwith.recommendations(url)

// ↪️ Get live and historical redirect data for a domain
await builtwith.redirects(url)

// 🛒 Search for e-commerce sites selling specific products
await builtwith.product('shoes')

// 🔎 Semantic vector search for technologies and categories
await builtwith.vectorSearch('react framework')
await builtwith.vectorSearch('ecommerce platform', { limit: 20 })

// 💬 Natural language website list lookup
await builtwith.ask('Magento websites in Spain')

// Full report (up to 1000 results)
const result = await builtwith.ask('Shopify stores in the US', { commit: true })

// Paginate using NextOffset from previous response
await builtwith.ask('Shopify stores in the US', { commit: true, nextOffset: result.NextOffset })
```

## 🔐 Agent Device-Code Authorization

Agents can obtain a temporary `bw-` prefixed API token without the user pasting their key. These are module-level static functions — no API key needed to call them.

```js
const BuiltWith = require('builtwith-api');

// Step 1: start the flow
const start = await BuiltWith.agentAuthStart();
// start.data => { device_code, verification_uri }

console.log(`Open in browser: ${start.data.verification_uri}`);

// Step 2: poll every 5 seconds until approved or denied
const token = await BuiltWith.agentAuthToken(start.data.device_code);
// token.data => { status: 'pending' | 'approved' | 'denied', access_token? }

if (token.data.status === 'approved') {
  const builtwith = BuiltWith(token.data.access_token);
  // use normally
}
```

## 📚 Learn More

Check out the full API docs at [api.builtwith.com](https://api.builtwith.com) 🎉

Relationships paging: `await builtwith.relationships("example.com", { page: 2, ip: true })`. Read `next_page` and `more_results` from the returned response.
