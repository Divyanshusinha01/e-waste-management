import { PrismaClient, RequestStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.disposalRecord.deleteMany();
  await prisma.recyclingRecord.deleteMany();
  await prisma.requestItem.deleteMany();
  await prisma.collectionRequest.deleteMany();
  await prisma.collector.deleteMany();
  await prisma.collectionCenter.deleteMany();
  await prisma.wasteCategory.deleteMany();
  await prisma.recyclingFacility.deleteMany();
  await prisma.customer.deleteMany();

  const customers = await Promise.all(
    [
      {
        name: "Aarav Sharma",
        email: "aarav.sharma@email.com",
        phone: "+91-98100-10001",
        address: "12 MG Road, Bengaluru",
      },
      {
        name: "Priya Nair",
        email: "priya.nair@email.com",
        phone: "+91-98100-10002",
        address: "45 Brigade Road, Bengaluru",
      },
      {
        name: "Rohan Mehta",
        email: "rohan.mehta@email.com",
        phone: "+91-98100-10003",
        address: "88 Linking Road, Mumbai",
      },
      {
        name: "Sneha Iyer",
        email: "sneha.iyer@email.com",
        phone: "+91-98100-10004",
        address: "21 Anna Salai, Chennai",
      },
      {
        name: "Vikram Singh",
        email: "vikram.singh@email.com",
        phone: "+91-98100-10005",
        address: "9 Connaught Place, Delhi",
      },
      {
        name: "Ananya Gupta",
        email: "ananya.gupta@email.com",
        phone: "+91-98100-10006",
        address: "67 Baner Road, Pune",
      },
      {
        name: "Kabir Joshi",
        email: "kabir.joshi@email.com",
        phone: "+91-98100-10007",
        address: "3 Banjara Hills, Hyderabad",
      },
      {
        name: "Meera Patel",
        email: "meera.patel@email.com",
        phone: "+91-98100-10008",
        address: "15 CG Road, Ahmedabad",
      },
    ].map((data) => prisma.customer.create({ data })),
  );

  const centers = await Promise.all(
    [
      {
        centerName: "GreenDrop Hub North",
        location: "Hebbal, Bengaluru",
        contact: "+91-80-4001-1001",
      },
      {
        centerName: "EcoCollect West",
        location: "Andheri, Mumbai",
        contact: "+91-22-4001-1002",
      },
      {
        centerName: "CircuitCare South",
        location: "T Nagar, Chennai",
        contact: "+91-44-4001-1003",
      },
    ].map((data) => prisma.collectionCenter.create({ data })),
  );

  const collectors = await Promise.all(
    [
      { name: "Ravi Kumar", phone: "+91-99000-20001", centerId: centers[0].centerId },
      { name: "Suresh Patil", phone: "+91-99000-20002", centerId: centers[0].centerId },
      { name: "Imran Khan", phone: "+91-99000-20003", centerId: centers[1].centerId },
      { name: "Neha Desai", phone: "+91-99000-20004", centerId: centers[1].centerId },
      { name: "Arun Raj", phone: "+91-99000-20005", centerId: centers[2].centerId },
      { name: "Lakshmi Devi", phone: "+91-99000-20006", centerId: centers[2].centerId },
    ].map((data) => prisma.collector.create({ data })),
  );

  const categories = await Promise.all(
    [
      {
        categoryName: "Mobile Phones",
        description: "Smartphones and feature phones",
      },
      {
        categoryName: "Laptops",
        description: "Notebook computers and chargers",
      },
      {
        categoryName: "Batteries",
        description: "Lithium-ion and alkaline batteries",
      },
      {
        categoryName: "Printers",
        description: "Inkjet and laser printers",
      },
      {
        categoryName: "Monitors",
        description: "LCD and LED display units",
      },
      {
        categoryName: "Cables & Accessories",
        description: "Chargers, cables, adapters",
      },
      {
        categoryName: "Home Appliances",
        description: "Small electronic appliances",
      },
      {
        categoryName: "Circuit Boards",
        description: "Motherboards and PCBs",
      },
    ].map((data) => prisma.wasteCategory.create({ data })),
  );

  const facilities = await Promise.all(
    [
      {
        facilityName: "ReClaim Metals Plant",
        location: "Peenya Industrial Area, Bengaluru",
        contact: "+91-80-5001-2001",
      },
      {
        facilityName: "Circuit Recovery Works",
        location: "MIDC, Pune",
        contact: "+91-20-5001-2002",
      },
      {
        facilityName: "SafeDispose Processing",
        location: "Sriperumbudur, Chennai",
        contact: "+91-44-5001-2003",
      },
    ].map((data) => prisma.recyclingFacility.create({ data })),
  );

  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  };

  const requestSpecs: Array<{
    customerIndex: number;
    daysAgo: number;
    status: RequestStatus;
    centerIndex?: number;
    collectorIndex?: number;
    items: Array<{ categoryIndex: number; quantity: number; weight: number }>;
  }> = [
    {
      customerIndex: 0,
      daysAgo: 12,
      status: RequestStatus.COMPLETED,
      centerIndex: 0,
      collectorIndex: 0,
      items: [
        { categoryIndex: 0, quantity: 4, weight: 0.8 },
        { categoryIndex: 2, quantity: 10, weight: 2.5 },
      ],
    },
    {
      customerIndex: 1,
      daysAgo: 10,
      status: RequestStatus.PROCESSING,
      centerIndex: 0,
      collectorIndex: 1,
      items: [
        { categoryIndex: 1, quantity: 2, weight: 4.2 },
        { categoryIndex: 5, quantity: 8, weight: 1.1 },
      ],
    },
    {
      customerIndex: 2,
      daysAgo: 9,
      status: RequestStatus.COLLECTED,
      centerIndex: 1,
      collectorIndex: 2,
      items: [{ categoryIndex: 3, quantity: 1, weight: 6.0 }],
    },
    {
      customerIndex: 3,
      daysAgo: 8,
      status: RequestStatus.ASSIGNED,
      centerIndex: 2,
      collectorIndex: 4,
      items: [
        { categoryIndex: 4, quantity: 3, weight: 12.0 },
        { categoryIndex: 7, quantity: 5, weight: 3.4 },
      ],
    },
    {
      customerIndex: 4,
      daysAgo: 7,
      status: RequestStatus.PENDING,
      items: [{ categoryIndex: 0, quantity: 6, weight: 1.2 }],
    },
    {
      customerIndex: 5,
      daysAgo: 6,
      status: RequestStatus.PENDING,
      items: [
        { categoryIndex: 6, quantity: 2, weight: 9.5 },
        { categoryIndex: 5, quantity: 12, weight: 1.8 },
      ],
    },
    {
      customerIndex: 6,
      daysAgo: 5,
      status: RequestStatus.COMPLETED,
      centerIndex: 1,
      collectorIndex: 3,
      items: [
        { categoryIndex: 1, quantity: 1, weight: 2.1 },
        { categoryIndex: 2, quantity: 15, weight: 3.0 },
        { categoryIndex: 5, quantity: 4, weight: 0.6 },
      ],
    },
    {
      customerIndex: 7,
      daysAgo: 4,
      status: RequestStatus.CANCELLED,
      items: [{ categoryIndex: 3, quantity: 2, weight: 11.0 }],
    },
    {
      customerIndex: 0,
      daysAgo: 3,
      status: RequestStatus.PROCESSING,
      centerIndex: 0,
      collectorIndex: 0,
      items: [{ categoryIndex: 7, quantity: 7, weight: 4.8 }],
    },
    {
      customerIndex: 1,
      daysAgo: 3,
      status: RequestStatus.ASSIGNED,
      centerIndex: 0,
      collectorIndex: 1,
      items: [
        { categoryIndex: 0, quantity: 3, weight: 0.6 },
        { categoryIndex: 4, quantity: 1, weight: 4.5 },
      ],
    },
    {
      customerIndex: 2,
      daysAgo: 2,
      status: RequestStatus.COLLECTED,
      centerIndex: 1,
      collectorIndex: 2,
      items: [{ categoryIndex: 6, quantity: 1, weight: 7.2 }],
    },
    {
      customerIndex: 3,
      daysAgo: 2,
      status: RequestStatus.PENDING,
      items: [{ categoryIndex: 5, quantity: 20, weight: 2.4 }],
    },
    {
      customerIndex: 4,
      daysAgo: 1,
      status: RequestStatus.COMPLETED,
      centerIndex: 2,
      collectorIndex: 5,
      items: [
        { categoryIndex: 1, quantity: 2, weight: 5.0 },
        { categoryIndex: 2, quantity: 8, weight: 1.6 },
      ],
    },
    {
      customerIndex: 5,
      daysAgo: 1,
      status: RequestStatus.PROCESSING,
      centerIndex: 2,
      collectorIndex: 4,
      items: [{ categoryIndex: 0, quantity: 5, weight: 1.0 }],
    },
    {
      customerIndex: 6,
      daysAgo: 0,
      status: RequestStatus.PENDING,
      items: [
        { categoryIndex: 3, quantity: 1, weight: 5.5 },
        { categoryIndex: 7, quantity: 2, weight: 1.3 },
      ],
    },
  ];

  const createdRequests = [];
  for (const spec of requestSpecs) {
    const request = await prisma.collectionRequest.create({
      data: {
        customerId: customers[spec.customerIndex].customerId,
        requestDate: daysAgo(spec.daysAgo),
        status: spec.status,
        centerId:
          spec.centerIndex !== undefined
            ? centers[spec.centerIndex].centerId
            : null,
        collectorId:
          spec.collectorIndex !== undefined
            ? collectors[spec.collectorIndex].collectorId
            : null,
        items: {
          create: spec.items.map((item) => ({
            categoryId: categories[item.categoryIndex].categoryId,
            quantity: item.quantity,
            weight: item.weight,
          })),
        },
      },
      include: { items: true },
    });
    createdRequests.push(request);
  }

  const recyclingTargets = [
    { requestIndex: 0, itemIndex: 0, facilityIndex: 0, recovered: 0.55, days: 10 },
    { requestIndex: 0, itemIndex: 1, facilityIndex: 0, recovered: 1.8, days: 10 },
    { requestIndex: 1, itemIndex: 0, facilityIndex: 1, recovered: 2.9, days: 8 },
    { requestIndex: 6, itemIndex: 0, facilityIndex: 1, recovered: 1.5, days: 3 },
    { requestIndex: 6, itemIndex: 1, facilityIndex: 2, recovered: 2.2, days: 3 },
    { requestIndex: 8, itemIndex: 0, facilityIndex: 0, recovered: 3.1, days: 2 },
    { requestIndex: 12, itemIndex: 0, facilityIndex: 2, recovered: 3.6, days: 1 },
    { requestIndex: 13, itemIndex: 0, facilityIndex: 2, recovered: 0.7, days: 0 },
  ];

  const recyclingRecords = [];
  for (const target of recyclingTargets) {
    const item = createdRequests[target.requestIndex].items[target.itemIndex];
    const record = await prisma.recyclingRecord.create({
      data: {
        itemId: item.itemId,
        facilityId: facilities[target.facilityIndex].facilityId,
        processingDate: daysAgo(target.days),
        recoveredWeight: target.recovered,
      },
    });
    recyclingRecords.push(record);
  }

  await prisma.disposalRecord.createMany({
    data: [
      {
        recordId: recyclingRecords[0].recordId,
        disposalMethod: "Secure shredding",
        disposalDate: daysAgo(9),
      },
      {
        recordId: recyclingRecords[1].recordId,
        disposalMethod: "Hazardous landfill",
        disposalDate: daysAgo(9),
      },
      {
        recordId: recyclingRecords[3].recordId,
        disposalMethod: "Metal recovery residue",
        disposalDate: daysAgo(2),
      },
      {
        recordId: recyclingRecords[6].recordId,
        disposalMethod: "Certified incineration",
        disposalDate: daysAgo(0),
      },
    ],
  });

  console.log("Seed completed:");
  console.log(`  Customers: ${customers.length}`);
  console.log(`  Centers: ${centers.length}`);
  console.log(`  Collectors: ${collectors.length}`);
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Facilities: ${facilities.length}`);
  console.log(`  Requests: ${createdRequests.length}`);
  console.log(`  Recycling records: ${recyclingRecords.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
