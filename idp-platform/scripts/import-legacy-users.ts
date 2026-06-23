import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const usersData = [
  {
    email: 'smmehdi205@gmail.com',
    name: 'John Watson',
    phone: '+919999999999',
    clerkId: 'clerk_legacy_smmehdi205',
    application: {
      id: 'app_legacy_watson',
      productType: 'DIGITAL',
      validity: 1,
      status: 'APPROVED',
      fullName: 'John Watson',
      email: 'smmehdi205@gmail.com',
      phone: '9999935154',
      country: 'United States',
      address: '380 Birch Bark Dr Brick, New Jersey(NJ), 08723',
      dob: new Date('1995-02-28'),
      gender: 'Male',
      countryOfBirth: 'UNITED STATES',
      countryOfResidence: 'United States',
      licenseNumber: 'A5491 02837 46519',
      idpNumber: 'IDP/26/DL/P1003',
      licenseClass: 'A',
      parentName: 'Robert Watson',
      baseAmount: 1.0,
      finalAmount: 1.0,
      currency: 'INR',
      profilePhotoUrl: 'https://drivinginternationalassociation.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-02-at-4.45.53-PM.jpeg',
      licenseUrl: 'https://drivinginternationalassociation.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-02-at-4.45.53-PM-1.jpeg',
      createdAt: new Date('2026-03-17T14:22:40.000Z'),
      updatedAt: new Date('2026-03-17T14:22:40.000Z')
    }
  },
  {
    email: 'ansarishabab609@gmail.com',
    name: 'Shabab Ansari',
    phone: '+919997589484',
    clerkId: 'clerk_legacy_ansarishabab609',
    application: {
      id: 'app_legacy_ansari',
      productType: 'DIGITAL',
      validity: 1,
      status: 'APPROVED',
      fullName: 'Shabab Ansari',
      email: 'ansarishabab609@gmail.com',
      phone: '09997589484',
      country: 'India',
      address: 'vashali cloud 9, cloud 9 tower sector 1 vaishali',
      dob: new Date('2003-03-03'),
      gender: 'Male',
      countryOfBirth: 'India',
      countryOfResidence: 'India',
      licenseNumber: 'QWE/25/IND/DL58',
      idpNumber: 'IDP/26/DL/P1004',
      licenseClass: 'A',
      parentName: 'javed',
      baseAmount: 1.0,
      finalAmount: 1.0,
      currency: 'INR',
      profilePhotoUrl: 'driver-license-app/uploads/1773740640_selfie_69b92260b2606.png',
      licenseUrl: 'driver-license-app/uploads/1773740640_local_license_69b92260b27b3.png',
      createdAt: new Date('2026-03-17T09:44:00.000Z'),
      updatedAt: new Date('2026-03-17T09:44:00.000Z')
    }
  },
  {
    email: 'devilmalik95250@gmail.com',
    name: 'devil malik',
    phone: '7896541320',
    clerkId: 'clerk_legacy_devilmalik95250',
    application: {
      id: 'app_legacy_devil',
      productType: 'NFC_KIT',
      validity: 5,
      status: 'APPROVED',
      fullName: 'devil malik',
      email: 'devilmalik95250@gmail.com',
      phone: '7896541320',
      country: 'Dominica',
      address: 'S-488, 1st Floor, Greater Kailash-1',
      dob: new Date('2000-03-02'),
      gender: 'Male',
      countryOfBirth: 'Dominica',
      countryOfResidence: 'Dominica',
      licenseNumber: '78/qwe/789/88',
      idpNumber: 'DL141893',
      licenseClass: 'Motorcycles, with or without a side-car, invalid carriages and threewheeled motor vehicles with an unladen weight not exceeding 400 kg (900lbs.)',
      baseAmount: 4814.0,
      finalAmount: 4814.0,
      currency: 'INR',
      profilePhotoUrl: 'https://drivinginternationalassociation.com/wp-content/uploads/forminator/4760_000c720cf9cb8fe3353d3fc5416b2509/uploads/JFJ3P7IcW8mb-beltsss8.png',
      licenseUrl: 'https://drivinginternationalassociation.com/wp-content/uploads/forminator/4760_000c720cf9cb8fe3353d3fc5416b2509/uploads/iO74W6gVjYy7-8b167af653c2399dd93b952a48740620.jpg',
      createdAt: new Date('2025-10-13T12:50:10.000Z'),
      updatedAt: new Date('2025-10-13T12:50:10.000Z')
    }
  },
  {
    email: 'suhail.bilal2005@gmail.com',
    name: 'Suhail Bilal',
    phone: '+60108691224',
    clerkId: 'clerk_legacy_suhailbilal2005',
    application: {
      id: 'app_legacy_suhail',
      productType: 'NFC_KIT',
      validity: 1,
      status: 'APPROVED',
      fullName: 'Suhail Bilal',
      email: 'suhail.bilal2005@gmail.com',
      phone: '+60108691224',
      country: 'Malaysia',
      address: 'Malaysia',
      dob: null,
      gender: 'Male',
      countryOfBirth: 'Malaysia',
      countryOfResidence: 'Malaysia',
      licenseNumber: 'PENDING_LEGACY',
      idpNumber: 'IDP/26/DL/P1005',
      baseAmount: 2999.0,
      finalAmount: 2999.0,
      currency: 'INR',
      createdAt: new Date('2026-02-18T08:22:07.000Z'),
      updatedAt: new Date('2026-02-18T08:22:07.000Z')
    }
  },
  {
    email: 'Kashish.jain@ngmbsoftwaresolution.in',
    name: 'Kashish Jain',
    phone: '+919286284750',
    clerkId: 'clerk_legacy_kashishjain',
    application: {
      id: 'app_legacy_kashish',
      productType: 'DIGITAL',
      validity: 1,
      status: 'APPROVED',
      fullName: 'Kashish Jain',
      email: 'Kashish.jain@ngmbsoftwaresolution.in',
      phone: '+919286284750',
      country: 'India',
      address: 'India',
      dob: null,
      gender: 'Male',
      countryOfBirth: 'India',
      countryOfResidence: 'India',
      licenseNumber: 'PENDING_LEGACY',
      idpNumber: 'IDP/26/DL/P1006',
      baseAmount: 1999.0,
      finalAmount: 1999.0,
      currency: 'INR',
      createdAt: new Date('2026-02-18T09:45:53.000Z'),
      updatedAt: new Date('2026-02-18T09:45:53.000Z')
    }
  }
];

async function main() {
  console.log('Starting import of 5 legacy users and applications...');
  for (const record of usersData) {
    // 1. Upsert User
    const user = await prisma.user.upsert({
      where: { email: record.email },
      update: {
        name: record.name,
        phone: record.phone,
        clerkId: record.clerkId
      },
      create: {
        email: record.email,
        name: record.name,
        phone: record.phone,
        clerkId: record.clerkId,
        role: 'USER'
      }
    });

    console.log(`Upserted user: ${user.email} (${user.id})`);

    // 2. Upsert Application
    const app = await prisma.application.upsert({
      where: { id: record.application.id },
      update: {
        ...record.application,
        userId: user.id
      },
      create: {
        ...record.application,
        userId: user.id
      }
    });

    console.log(`Upserted application for: ${app.fullName} with ID: ${app.id} / IDP: ${app.idpNumber}`);
  }
  console.log('Import completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error importing data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
