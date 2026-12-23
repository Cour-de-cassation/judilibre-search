require('../env');

class Elastic {
  constructor() {
    if (process.env.WITHOUT_ELASTIC) {
      this.data = null;
    } else {
      const { Client } = require('@elastic/elasticsearch');
      this.client = new Client({ nodes: `${process.env.ELASTIC_NODE}`.split(','), ssl: { rejectUnauthorized: false } });
      // Retry a failed node after 60s at most (up to 32 min by default):
      this.client.connectionPool.resurrectTimeoutCutoff = 0;
    }
  }

  buildQuery(query, target, relaxed, preference) {
    return require('./query').apply(this, [query, target, relaxed, preference]);
  }

  async published(query) {
    return await require('./published').apply(this, [query]);
  }

  async search(query, preference, host) {
    return await require('./search').apply(this, [query, preference, host]);
  }

  async decision(query, host) {
    return await require('./decision').apply(this, [query, host]);
  }

  async export(query, preference, host) {
    return await require('./export').apply(this, [query, preference, host]);
  }

  async exportTransaction(query, preference) {
    return await require('./exportTransaction').apply(this, [query, preference]);
  }

  async stats(query) {
    return await require('./stats').apply(this, [query]);
  }

  async scan(query, preference, host) {
    return await require('./scan/fetch')(this, query, preference, host);
  }
}

module.exports = new Elastic();
