const { runSeedCli } = require('./seedSafety');
const { seed, migration } = require('../models/Placement');

if (require.main === module) {
  if (process.argv.length === 3 && process.argv[2] === '--dry-run') {
    console.log('Validated candidates including revision:', migration().length);
  } else
    runSeedCli(async () =>
      console.log('Inserted:', (await seed()).upsertedCount),
    );
}
