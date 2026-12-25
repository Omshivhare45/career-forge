const { runSeedCli } = require('./seedSafety');
const seedLoveBabbar = require('./dsaJourneySeed');
const seedWebDev = require('./webDevSeed');
const seedSystemDesign = require('./systemDesignSeed');
const seedSpringBoot = require('./springBootSeed');
const User = require('../models/User');

async function seedCurriculum(admin) {
  if (admin && !(await User.exists({ email: admin.email }))) {
    await User.create({ fullName: 'CareerForge Admin', ...admin, role: 'admin' });
  }
  await seedLoveBabbar();
  await seedWebDev();
  await seedSystemDesign();
  await seedSpringBoot();
}

if (require.main === module) {
  runSeedCli(seedCurriculum);
}
