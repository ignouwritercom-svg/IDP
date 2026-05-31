import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { prisma } from '../src/lib/prisma';

async function main() {
  const appId = 'cmptgb0io0001u54sigul2k3m';
  
  console.log('Restoring application uploads...');
  const updated = await prisma.application.update({
    where: { id: appId },
    data: {
      licenseUrl: 'uploads/licenses/cmptgb0io0001u54sigul2k3m/1780212096297.jpg',
      passportUrl: 'uploads/passports/cmptgb0io0001u54sigul2k3m/1780212102379.jpg',
      profilePhotoUrl: 'uploads/profiles/cmptgb0io0001u54sigul2k3m/1780212099468.jpg',
    },
  });

  console.log('Application updated successfully in DB:', updated);
}

main().catch(console.error);
