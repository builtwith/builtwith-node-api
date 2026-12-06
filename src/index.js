const utils = require("./utils");
const { VALID_RESPONSE_TYPES } = require("./config");

function getListReference(parameter, responseFormat = "json") {
  if (!["json", "xml"].includes(responseFormat)) {
    throw new Error("Lists reference lookups support JSON and XML.");
  }
  const url = new URL("https://api.builtwith.com/lists14/api." + responseFormat);
  url.searchParams.set(parameter, "yes");
  return utils.makeStandardRequest(url.toString(), responseFormat);
}

function BuiltWith(apiKey, moduleParams = {}) {
  const responseFormat = moduleParams.responseFormat || "json";

  if (!Object.values(VALID_RESPONSE_TYPES).includes(responseFormat)) {
    throw new Error(
      `Invalid 'responseFormat'. Valid formats are 'xml', 'txt', 'csv', 'tsv', and 'json'. You input ${responseFormat}`,
    );
  }

  if (responseFormat === VALID_RESPONSE_TYPES.TXT) {
    console.warn(
      "TXT response format is only supported for the BuiltWith Lists API. See: https://api.builtwith.com/lists-api",
    );
  }

  function constructBuiltWithURL(
    apiName,
    requestParams = {},
    subdomain = "api",
    endpoint = "api",
  ) {
    let bwURL = `https://${subdomain}.builtwith.com/${apiName}/${endpoint}.${responseFormat}?KEY=${apiKey}`;

    const qs = utils.paramsObjToQueryString(requestParams);
    if (qs) {
      bwURL += `&${qs}`;
    }

    return bwURL;
  }

  function checkUrlData(url, isMultiDomain = true) {
    if (Array.isArray(url)) {
      if (!isMultiDomain) throw new Error("API does not allow for multi-domain LOOKUP");
      if (url.length > 16) throw new Error("Domain LOOKUP size too big (16 max)");
    }
  }

  function getListFilterParams(params = {}) {
    const filterKeys = [
      "SPEND", "REVENUE", "SKU", "FOLLOWERS", "EMPLOYEES", "SITEMAP",
      "PAGERANK", "BWRANK", "TRANCO", "MAJESTIC", "BWS", "ECAT",
      "ECOMMERCE_CATEGORY", "PRIMARY_BUSINESS", "BUSINESS_MODEL", "TARGET_CUSTOMER", "CUSTOMER_SIZE",
      "AIM", "AIO", "AIR", "AIV",
    ];
    const filters = {};

    for (const [key, value] of Object.entries(params.filters || {})) {
      filters[key.toUpperCase()] = value;
    }

    for (const key of filterKeys) {
      const lowerKey = key.toLowerCase();
      if (params[lowerKey] !== undefined) filters[key] = params[lowerKey];
      if (params[key] !== undefined) filters[key] = params[key];
    }

    return filters;
  }

  return {
    /**
     * Make a request to the BuiltWith Free API
     *
     * @see https://api.builtwith.com/free-api
     * @param {String} url
     */
    free: async function (url) {
      checkUrlData(url, false);

      const bwURL = constructBuiltWithURL("free1", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Domain API
     *
     * @see https://api.builtwith.com/domain-api
     * @param {(string|string[])} url
     * @param {Object} params
     */
    domain: async function (url, params) {
      checkUrlData(url);
      const hideAll = params && params.hideAll !== undefined ? params.hideAll : false;
      const noMetaData = params && params.noMetaData !== undefined ? params.noMetaData : false;
      const noAttributeData = params && params.noAttributeData !== undefined ? params.noAttributeData : false;
      const hideDescriptionAndLinks = params && params.hideDescriptionAndLinks !== undefined ? params.hideDescriptionAndLinks : false;
      const onlyLiveTechnologies = params && params.onlyLiveTechnologies !== undefined ? params.onlyLiveTechnologies : false;
      const noPII = params && params.noPII !== undefined ? params.noPII : undefined;
      const firstDetectedRange = params && params.firstDetectedRange !== undefined ? params.firstDetectedRange : undefined;
      const lastDetectedRange = params && params.lastDetectedRange !== undefined ? params.lastDetectedRange : undefined;

      const bwURL = constructBuiltWithURL("v27", {
        LOOKUP: url,
        HIDETEXT: hideAll,
        HIDEDL: hideDescriptionAndLinks,
        LIVEONLY: onlyLiveTechnologies,
        NOMETA: noMetaData,
        NOATTR: noAttributeData,
        NOPII: noPII,
        FDRANGE: firstDetectedRange,
        LDRANGE: lastDetectedRange,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Change API
     *
     * @see https://api.builtwith.com/change-api
     * @param {(string|string[])} url
     * @param {Object} params
     */
    change: async function (url, params) {
      checkUrlData(url);
      const since = params && params.since;
      const lookup = Array.isArray(url) ? url.join(",") : url;

      const bwURL = constructBuiltWithURL("change1", {
        LOOKUP: lookup,
        SINCE: since ? encodeURIComponent(since) : undefined,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Lists API
     *
     * @see https://api.builtwith.com/lists-api
     * @param {String} technology
     * @param {Object} params
     */
    lists: async function (technology, params) {
      const includeMetaData = params && params.includeMetaData !== undefined ? params.includeMetaData : false;
      const offset = params && params.offset;
      const since = params && params.since;
      const otherTechs = params && params.otherTechs;
      const filters = getListFilterParams(params);

      const bwURL = new URL(constructBuiltWithURL("lists14"));
      const listParams = {
        TECH: technology,
        OTHERTECHS: otherTechs,
        META: includeMetaData === true ? "yes" : includeMetaData,
        OFFSET: offset,
        SINCE: since,
        ...filters,
      };
      for (const [key, value] of Object.entries(listParams)) {
        if (value != null) bwURL.searchParams.set(key, value);
      }

      return utils.makeBulletProofRequest(bwURL.toString(), responseFormat);
    },

    ecommerceCategories: async function () {
      return getListReference("ECOMMERCE_CATEGORIES", responseFormat);
    },

    primaryBusinesses: async function () {
      return getListReference("PRIMARY_BUSINESSES", responseFormat);
    },

    /**
     * Make a request to the BuiltWith Relationships API
     *
     * @see https://api.builtwith.com/relationships-api
     * @param {(string|string[])} url
     */
    relationships: async function (url, params = {}) {
      checkUrlData(url, false);
      if (params.page != null && (!Number.isInteger(params.page) || params.page < 1)) throw new Error("page must be a positive integer");
      const bwURL = constructBuiltWithURL("rv5", {
        LOOKUP: url,
        PAGE: params.page,
        IP: params.ip ? "yes" : undefined,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Keywords API
     *
     * @see https://api.builtwith.com/keywords-api
     * @param {(string|string[])} url
     */
    keywords: async function (url) {
      checkUrlData(url);
      const bwURL = constructBuiltWithURL("kw2", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Trends API
     *
     * @see https://api.builtwith.com/trends-api
     * @param {String} technology
     * @param {Object} params
     */
    trends: async function (technology, params) {
      const date = params && params.date;

      const bwURL = constructBuiltWithURL("trends/v6", {
        TECH: technology,
        DATE: date,
      });

      return utils.makeBulletProofRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Company to URL API
     *
     * @see https://api.builtwith.com/company-to-url-api
     * @param {String} companyName
     * @param {Object} params
     */
    companyToUrl: async function (companyName, params) {
      const tld = params && params.tld;
      const amount = params && params.amount;

      const bwURL = constructBuiltWithURL("ctu3", {
        COMPANY: encodeURIComponent(companyName),
        TLD: tld,
        AMOUNT: amount,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Domain Live API
     *
     * @see https://api.builtwith.com/domain-live-api
     * @param {String} url
     */
    domainLive: async function (url) {
      const bwURL = constructBuiltWithURL("ddlv2", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Trust API
     *
     * @see https://api.builtwith.com/trust-api
     * @param {String} url
     * @param {Object} params
     */
    trust: async function (url, params) {
      const words = (params && params.words) || "";
      const live = params && params.live !== undefined ? params.live : false;

      const bwURL = constructBuiltWithURL("trustv2", {
        LOOKUP: url,
        WORDS: words
          .split(",")
          .map((wrd) => wrd.trim())
          .join(","),
        LIVE: live,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Tags API
     *
     * @see https://api.builtwith.com/tags-api
     * @param {String} lookup - domain or IP (use format IP-1.2.3.4 for IP lookups)
     */
    tags: async function (lookup) {
      checkUrlData(lookup, false);

      const bwURL = constructBuiltWithURL("tag1", {
        LOOKUP: lookup,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Recommendations API
     *
     * @see https://api.builtwith.com/recommendations-api
     * @param {String} url
     */
    recommendations: async function (url) {
      checkUrlData(url, false);

      const bwURL = constructBuiltWithURL("rec1", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Redirects API
     *
     * @see https://api.builtwith.com/redirects-api
     * @param {String} url
     */
    redirects: async function (url) {
      checkUrlData(url, false);

      const bwURL = constructBuiltWithURL("redirect1", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Product API
     *
     * @see https://api.builtwith.com/product-api
     * @param {String} query - product search query
     */
    product: async function (query) {
      const bwURL = constructBuiltWithURL("productv1", {
        QUERY: query,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Vector Search API
     * @see https://api.builtwith.com/vector-api
     * @param {String} query - text search query
     * @param {Object} params
     */
    vectorSearch: async function (query, params) {
      const limit = params && params.limit;
      const bwURL = constructBuiltWithURL("vector/v1", {
        QUERY: query,
        LIMIT: limit,
      });
      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Keyword Search API
     * @see https://api.builtwith.com/keyword-search-api
     * @param {String} keyword - keyword to search for
     * @param {Object} params - optional: { limit, offset }
     */
    keywordSearch: async function (keyword, params) {
      const limit = params && params.limit;
      const offset = params && params.offset;
      const bwURL = constructBuiltWithURL("kws1", {
        KEYWORD: keyword,
        LIMIT: limit,
        OFFSET: offset,
      });
      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith VAT API
     *
     * @see https://api.builtwith.com/vat-api
     * @param {String} url - 1 to 16 comma-separated domains
     */
    vat: async function (url) {
      checkUrlData(url);

      const bwURL = constructBuiltWithURL("vat1", {
        LOOKUP: url,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith VAT Types API
     *
     * @see https://api.builtwith.com/vat-api
     */
    vatTypes: async function () {
      const bwURL = constructBuiltWithURL("vat1", {}, "api", "types");

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith MCP API
     *
     * @see https://api.builtwith.com/mcp-api
     * @param {Object} params - optional: { search, category, offset }
     *   search {String} - matches domain, description, endpoint URL, and tool names/descriptions
     *   category {String} - category to filter by
     *   offset {Number} - pagination offset
     */
    mcpRegistry: async function (params = {}) {
      const bwURL = constructBuiltWithURL("mcp2", {
        SEARCH: params.search,
        CATEGORY: params.category,
        OFFSET: params.offset,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith MCP API (v2)
     *
     * @see https://api.builtwith.com/mcp-api
     * @param {Object} params - optional: { search, category, offset }
     *   search {String} - matches domain, description, endpoint URL, and tool names/descriptions
     *   category {String} - category to filter by
     *   offset {Number} - pagination offset
     */
    mcpRegistryV2: async function (params = {}) {
      const bwURL = constructBuiltWithURL("mcp2", {
        SEARCH: params.search,
        CATEGORY: params.category,
        OFFSET: params.offset,
      });

      return utils.makeStandardRequest(bwURL, responseFormat);
    },

    /**
     * Make a request to the BuiltWith Ask API
     * @see https://api.builtwith.com/ask-api
     * @param {String} query - natural language query (e.g. "Magento websites in Spain")
     * @param {Object} params - optional: { commit, nextOffset, meta }
     *   commit {Boolean} - set true to run a full report (up to 1000 results)
     *   nextOffset {String} - pagination offset from previous response's NextOffset
     *   meta {Boolean} - set true to include metadata
     */
    ask: async function (query, params) {
      const commit = params && params.commit;
      const nextOffset = params && params.nextOffset;
      const meta = params && params.meta;
      const bwURL = constructBuiltWithURL("ask1", {
        QUERY: query,
        COMMIT: commit ? "true" : undefined,
        NEXTOFFSET: nextOffset,
        META: meta ? "yes" : undefined,
      });
      return utils.makeStandardRequest(bwURL, responseFormat);
    },
  };
}

// ── Agent Device-Code Authorization (no API key required) ─────────────────────

async function agentAuthStart() {
  const https = require("https");
  return new Promise((resolve) => {
    const req = https.request(
      { hostname: "api.builtwith.com", path: "/agent-auth/start", method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": 2 } },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try { resolve({ ok: true, data: JSON.parse(body) }); }
          catch (_) { resolve({ ok: false, error: "Failed to parse response" }); }
        });
      }
    );
    req.on("error", (err) => resolve({ ok: false, error: err.message }));
    req.write("{}");
    req.end();
  });
}

async function agentAuthToken(deviceCode) {
  if (!deviceCode) throw new Error("deviceCode is required");
  const https = require("https");
  const payload = JSON.stringify({ device_code: deviceCode });
  return new Promise((resolve) => {
    const req = https.request(
      { hostname: "api.builtwith.com", path: "/agent-auth/token", method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) } },
      (res) => {
        let body = "";
        res.on("data", (chunk) => (body += chunk));
        res.on("end", () => {
          try { resolve({ ok: true, data: JSON.parse(body) }); }
          catch (_) { resolve({ ok: false, error: "Failed to parse response" }); }
        });
      }
    );
    req.on("error", (err) => resolve({ ok: false, error: err.message }));
    req.write(payload);
    req.end();
  });
}

// Constructor to authenticate and get module
const BuiltWithFactory = function (apiKey, moduleParams) {
  if (!apiKey) {
    throw new Error("You must initialize the BuiltWith module with an api key");
  }
  return BuiltWith(apiKey, moduleParams);
};

BuiltWithFactory.ecommerceCategories = (format) => getListReference("ECOMMERCE_CATEGORIES", format);
BuiltWithFactory.primaryBusinesses = (format) => getListReference("PRIMARY_BUSINESSES", format);

BuiltWithFactory.agentAuthStart = agentAuthStart;
BuiltWithFactory.agentAuthToken = agentAuthToken;

module.exports = BuiltWithFactory;
