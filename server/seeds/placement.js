const { runSeedCli } = require('./seedSafety');
const { seed } = require('../models/Placement');

if (require.main === module) {
  runSeedCli(seed);
}
