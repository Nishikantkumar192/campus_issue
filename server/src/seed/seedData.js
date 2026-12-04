const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Location = require('../models/Location');
const Issue = require('../models/Issue');
const IssueReport = require('../models/IssueReport');
const Notification = require('../models/Notification');
const {
  ROLES,
  ISSUE_STATUSES,
  ISSUE_CATEGORIES,
  PRIORITY_LEVELS,
  AFFECTED_SCOPES,
  REPORT_LINK_TYPES,
  LOCATION_TYPES,
} = require('../constants/enums');

const hoursAgo = (hrs) => new Date(Date.now() - hrs * 60 * 60 * 1000);
const daysAgo = (days) => hoursAgo(days * 24);

async function seed() {
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    console.log('Reset flag detected. Clearing collections...');
    await Promise.all([
      Notification.deleteMany({}),
      IssueReport.deleteMany({}),
      Issue.deleteMany({}),
      Location.deleteMany({}),
      Department.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  // 1. Departments (idempotent upsert by code)
  const departmentInputs = [
    {
      name: 'Electrical Maintenance',
      code: 'ELEC',
      categories: [ISSUE_CATEGORIES.ELECTRICAL, ISSUE_CATEGORIES.INFRASTRUCTURE_SAFETY],
      leadName: 'Ramesh Verma',
      contactEmail: 'electrical@campus.edu',
    },
    {
      name: 'Plumbing & Water Works',
      code: 'PLUMB',
      categories: [ISSUE_CATEGORIES.PLUMBING],
      leadName: 'Suresh Patil',
      contactEmail: 'plumbing@campus.edu',
    },
    {
      name: 'IT & Campus Network',
      code: 'IT_NET',
      categories: [ISSUE_CATEGORIES.WIFI_NETWORK],
      leadName: 'Ananya Deshmukh',
      contactEmail: 'itdesk@campus.edu',
    },
    {
      name: 'Facility & Classroom Infra',
      code: 'FACILITY',
      categories: [ISSUE_CATEGORIES.CLASSROOM_EQUIPMENT, ISSUE_CATEGORIES.HOSTEL_MAINTENANCE, ISSUE_CATEGORIES.OTHER],
      leadName: 'Vikram Singh',
      contactEmail: 'facilities@campus.edu',
    },
    {
      name: 'Sanitation & Housekeeping',
      code: 'SANITATION',
      categories: [ISSUE_CATEGORIES.SANITATION],
      leadName: 'Meena Kumari',
      contactEmail: 'sanitation@campus.edu',
    },
  ];

  const departments = {};
  for (const dept of departmentInputs) {
    const doc = await Department.findOneAndUpdate(
      { code: dept.code },
      { $setOnInsert: dept },
      { upsert: true, new: true }
    );
    departments[dept.code] = doc;
  }

  // 2. Locations (idempotent upsert by code)
  const locationInputs = [
    {
      building: 'CS Block',
      code: 'CS_BLOCK',
      type: LOCATION_TYPES.ACADEMIC,
      criticalityWeight: 15,
      floors: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
    },
    {
      building: 'Mechanical Block',
      code: 'MECH_BLOCK',
      type: LOCATION_TYPES.ACADEMIC,
      criticalityWeight: 14,
      floors: ['Ground Floor', '1st Floor', '2nd Floor'],
    },
    {
      building: 'Central Library',
      code: 'LIBRARY',
      type: LOCATION_TYPES.ACADEMIC,
      criticalityWeight: 15,
      floors: ['Ground Floor', '1st Floor', '2nd Floor'],
    },
    {
      building: 'Boys Hostel B',
      code: 'HOSTEL_B',
      type: LOCATION_TYPES.HOSTEL,
      criticalityWeight: 12,
      floors: ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'],
    },
    {
      building: 'Girls Hostel A',
      code: 'HOSTEL_A',
      type: LOCATION_TYPES.HOSTEL,
      criticalityWeight: 12,
      floors: ['Ground Floor', '1st Floor', '2nd Floor'],
    },
    {
      building: 'Main Cafeteria',
      code: 'CAFETERIA',
      type: LOCATION_TYPES.COMMON,
      criticalityWeight: 10,
      floors: ['Ground Floor', '1st Floor'],
    },
  ];

  const locations = {};
  for (const loc of locationInputs) {
    const doc = await Location.findOneAndUpdate(
      { code: loc.code },
      { $setOnInsert: loc },
      { upsert: true, new: true }
    );
    locations[loc.code] = doc;
  }

  // 3. Users (idempotent upsert by email)
  const passwordHash = await bcrypt.hash('Demo@1234', 10);
  const userInputs = [
    {
      name: 'Aarav Sharma',
      email: 'student@campus.edu',
      passwordHash,
      role: ROLES.STUDENT,
      studentId: '22BCS104',
      hostelOrBlock: 'Boys Hostel B',
    },
    {
      name: 'Priya Nair',
      email: 'priya@campus.edu',
      passwordHash,
      role: ROLES.STUDENT,
      studentId: '22BCS118',
      hostelOrBlock: 'Girls Hostel A',
    },
    {
      name: 'Dr. Rajesh Kulkarni',
      email: 'authority@campus.edu',
      passwordHash,
      role: ROLES.AUTHORITY,
      departmentId: departments.FACILITY._id,
    },
    {
      name: 'System Admin',
      email: 'admin@campus.edu',
      passwordHash,
      role: ROLES.ADMIN,
    },
  ];

  const users = {};
  for (const u of userInputs) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { $setOnInsert: u },
      { upsert: true, new: true }
    );
    users[u.email] = doc;
  }

  const aarav = users['student@campus.edu'];
  const priya = users['priya@campus.edu'];
  const authority = users['authority@campus.edu'];

  // 4. Issues & IssueReports (skip if CMP-1001 already exists)
  const existingDemo = await Issue.findOne({ issueKey: 'CMP-1001' });
  if (existingDemo) {
    console.log('Seed skipped for issues/reports (CMP-1001 already exists). Use --reset to reseed.');
    console.log({
      departments: Object.keys(departments).length,
      locations: Object.keys(locations).length,
      users: Object.keys(users).length,
      issues: await Issue.countDocuments(),
      issueReports: await IssueReport.countDocuments(),
    });
    await mongoose.disconnect();
    return;
  }

  const issueSeeds = [
    {
      issueKey: 'CMP-1001',
      title: 'Main Wi-Fi router down on CS Block 3rd Floor Labs',
      description: 'Campus Wi-Fi SSID drops every 2 minutes across Lab 301 and Lab 302 during practical sessions.',
      category: ISSUE_CATEGORIES.WIFI_NETWORK,
      loc: locations.CS_BLOCK,
      floor: '3rd Floor',
      roomOrArea: 'Lab 301-302',
      normalizedKey: 'cs_block|3rd_floor|lab_301_302',
      keywords: ['wifi', 'router', 'down', 'lab', 'network', 'drops'],
      status: ISSUE_STATUSES.IN_PROGRESS,
      priorityLevel: PRIORITY_LEVELS.CRITICAL,
      priorityScore: 81,
      priorityBreakdown: { safety: 0, affectedUsers: 20, category: 12, location: 15, age: 4, duplicates: 12 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.ENTIRE_BUILDING,
      assignedDepartmentId: departments.IT_NET._id,
      assignedStaffName: 'Ananya Deshmukh',
      reportCount: 4,
      createdBy: aarav._id,
      createdAt: daysAgo(2),
      extraReports: [
        { reporter: priya, title: 'No internet in CS Lab 301', description: 'Cannot access lab portal; Wi-Fi router blinking red.', score: 0.84, hrsAgo: 44 },
        { reporter: aarav, title: 'CS Block 3rd floor wifi dead', description: 'Entire 3rd floor wifi network disconnected.', score: 0.81, hrsAgo: 40 },
        { reporter: priya, title: 'Lab 302 Wi-Fi outage', description: 'Router offline in CS Block 3rd floor.', score: 0.79, hrsAgo: 36 },
      ],
    },
    {
      issueKey: 'CMP-1002',
      title: 'Major pipe burst flooding Boys Hostel B 1st Floor washroom',
      description: 'Main supply pipe near sink cracked and flooding corridor outside washroom wing.',
      category: ISSUE_CATEGORIES.PLUMBING,
      loc: locations.HOSTEL_B,
      floor: '1st Floor',
      roomOrArea: 'East Washroom',
      normalizedKey: 'boys_hostel_b|1st_floor|east_washroom',
      keywords: ['pipe', 'burst', 'flood', 'water', 'leak', 'washroom'],
      status: ISSUE_STATUSES.ASSIGNED,
      priorityLevel: PRIORITY_LEVELS.CRITICAL,
      priorityScore: 84,
      priorityBreakdown: { safety: 25, affectedUsers: 20, category: 14, location: 12, age: 5, duplicates: 8 },
      safetyHazard: true,
      affectedScope: AFFECTED_SCOPES.ENTIRE_BUILDING,
      assignedDepartmentId: departments.PLUMB._id,
      assignedStaffName: 'Suresh Patil',
      reportCount: 3,
      createdBy: aarav._id,
      createdAt: daysAgo(3),
      extraReports: [
        { reporter: priya, title: 'Water flooding Hostel B 1st floor', description: 'Water spilling into hallway from broken washroom pipe.', score: 0.88, hrsAgo: 68 },
        { reporter: aarav, title: 'Slippery flooded floor near washroom', description: 'Pipe leak getting worse in Hostel B 1st floor.', score: 0.82, hrsAgo: 60 },
      ],
    },
    {
      issueKey: 'CMP-1003',
      title: 'Projector HDMI port sparking in CS Block Room 102',
      description: 'Wall HDMI plate sparks when faculty laptop is plugged in; projector flickers off.',
      category: ISSUE_CATEGORIES.CLASSROOM_EQUIPMENT,
      loc: locations.CS_BLOCK,
      floor: '1st Floor',
      roomOrArea: 'Room 102',
      normalizedKey: 'cs_block|1st_floor|room_102',
      keywords: ['projector', 'hdmi', 'spark', 'flicker', 'classroom'],
      status: ISSUE_STATUSES.REPORTED,
      priorityLevel: PRIORITY_LEVELS.HIGH,
      priorityScore: 67,
      priorityBreakdown: { safety: 25, affectedUsers: 12, category: 10, location: 15, age: 5, duplicates: 0 },
      safetyHazard: true,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      reportCount: 1,
      createdBy: aarav._id,
      createdAt: daysAgo(3),
    },
    {
      issueKey: 'CMP-1004',
      title: 'Broken corridor emergency light in Girls Hostel A 2nd Floor',
      description: 'Corridor tube light near staircase has been out for 4 days making stairs dark at night.',
      category: ISSUE_CATEGORIES.ELECTRICAL,
      loc: locations.HOSTEL_A,
      floor: '2nd Floor',
      roomOrArea: 'North Staircase',
      normalizedKey: 'girls_hostel_a|2nd_floor|north_staircase',
      keywords: ['corridor', 'emergency', 'light', 'broken', 'staircase', 'dark'],
      status: ISSUE_STATUSES.REPORTED,
      priorityLevel: PRIORITY_LEVELS.HIGH,
      priorityScore: 60,
      priorityBreakdown: { safety: 15, affectedUsers: 12, category: 15, location: 12, age: 6, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      reportCount: 1,
      createdBy: priya._id,
      createdAt: daysAgo(4),
    },
    {
      issueKey: 'CMP-1005',
      title: 'Overflowing drainage near Main Cafeteria entrance',
      description: 'Outdoor drain grate clogged causing foul smell and standing water near lunch queue.',
      category: ISSUE_CATEGORIES.SANITATION,
      loc: locations.CAFETERIA,
      floor: 'Ground Floor',
      roomOrArea: 'Main Entrance',
      normalizedKey: 'main_cafeteria|ground_floor|main_entrance',
      keywords: ['drain', 'overflow', 'smell', 'water', 'cafeteria', 'sanitation'],
      status: ISSUE_STATUSES.IN_PROGRESS,
      priorityLevel: PRIORITY_LEVELS.HIGH,
      priorityScore: 58,
      priorityBreakdown: { safety: 0, affectedUsers: 20, category: 12, location: 10, age: 6, duplicates: 10 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.ENTIRE_BUILDING,
      assignedDepartmentId: departments.SANITATION._id,
      assignedStaffName: 'Meena Kumari',
      reportCount: 2,
      createdBy: aarav._id,
      createdAt: daysAgo(4),
      extraReports: [
        { reporter: priya, title: 'Clogged drain outside cafeteria', description: 'Bad odor and dirty water pooling near entrance.', score: 0.78, hrsAgo: 88 },
      ],
    },
    {
      issueKey: 'CMP-1006',
      title: 'Ceiling fan rattling loudly in Mechanical Block Room 201',
      description: 'Middle row ceiling fan wobbles and makes loud metallic noise during lectures.',
      category: ISSUE_CATEGORIES.CLASSROOM_EQUIPMENT,
      loc: locations.MECH_BLOCK,
      floor: '2nd Floor',
      roomOrArea: 'Room 201',
      normalizedKey: 'mechanical_block|2nd_floor|room_201',
      keywords: ['ceiling', 'fan', 'rattle', 'noise', 'wobble'],
      status: ISSUE_STATUSES.ASSIGNED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 40,
      priorityBreakdown: { safety: 0, affectedUsers: 12, category: 10, location: 14, age: 4, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      assignedDepartmentId: departments.FACILITY._id,
      assignedStaffName: 'Vikram Singh',
      reportCount: 1,
      createdBy: aarav._id,
      createdAt: daysAgo(2),
    },
    {
      issueKey: 'CMP-1007',
      title: 'Central Library 1st Floor AC cooling weak',
      description: 'Reading hall temperatures remain warm despite AC unit running continuously.',
      category: ISSUE_CATEGORIES.INFRASTRUCTURE_SAFETY,
      loc: locations.LIBRARY,
      floor: '1st Floor',
      roomOrArea: 'Quiet Reading Hall',
      normalizedKey: 'central_library|1st_floor|quiet_reading_hall',
      keywords: ['library', 'ac', 'cooling', 'warm', 'reading'],
      status: ISSUE_STATUSES.REPORTED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 47,
      priorityBreakdown: { safety: 0, affectedUsers: 12, category: 18, location: 15, age: 2, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      reportCount: 1,
      createdBy: priya._id,
      createdAt: daysAgo(1),
    },
    {
      issueKey: 'CMP-1008',
      title: 'Water cooler low pressure in Boys Hostel B Ground Floor',
      description: 'Drinking water dispenser trickle takes 2 minutes to fill one bottle.',
      category: ISSUE_CATEGORIES.HOSTEL_MAINTENANCE,
      loc: locations.HOSTEL_B,
      floor: 'Ground Floor',
      roomOrArea: 'Lobby Cooler',
      normalizedKey: 'boys_hostel_b|ground_floor|lobby_cooler',
      keywords: ['water', 'cooler', 'pressure', 'drinking', 'hostel'],
      status: ISSUE_STATUSES.REPORTED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 36,
      priorityBreakdown: { safety: 0, affectedUsers: 12, category: 10, location: 12, age: 2, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      reportCount: 1,
      createdBy: aarav._id,
      createdAt: daysAgo(1),
    },
    {
      issueKey: 'CMP-1009',
      title: 'Loose window latch in Mechanical Block Room 105',
      description: 'Side window latch is broken so window rattles when windy.',
      category: ISSUE_CATEGORIES.OTHER,
      loc: locations.MECH_BLOCK,
      floor: '1st Floor',
      roomOrArea: 'Room 105',
      normalizedKey: 'mechanical_block|1st_floor|room_105',
      keywords: ['window', 'latch', 'loose', 'broken'],
      status: ISSUE_STATUSES.REPORTED,
      priorityLevel: PRIORITY_LEVELS.LOW,
      priorityScore: 24,
      priorityBreakdown: { safety: 0, affectedUsers: 4, category: 6, location: 14, age: 0, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.INDIVIDUAL,
      reportCount: 1,
      createdBy: aarav._id,
      createdAt: hoursAgo(8),
    },
    {
      issueKey: 'CMP-1010',
      title: 'Broken ceiling light in Central Library Reading Hall',
      description: 'Two LED panels near study table 4 completely dead.',
      category: ISSUE_CATEGORIES.ELECTRICAL,
      loc: locations.LIBRARY,
      floor: 'Ground Floor',
      roomOrArea: 'Study Table 4',
      normalizedKey: 'central_library|ground_floor|study_table_4',
      keywords: ['ceiling', 'light', 'led', 'library', 'broken'],
      status: ISSUE_STATUSES.RESOLVED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 42,
      priorityBreakdown: { safety: 0, affectedUsers: 12, category: 15, location: 15, age: 0, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      assignedDepartmentId: departments.ELEC._id,
      assignedStaffName: 'Ramesh Verma',
      reportCount: 1,
      createdBy: priya._id,
      createdAt: hoursAgo(120),
      resolvedAt: hoursAgo(114),
    },
    {
      issueKey: 'CMP-1011',
      title: 'Wi-Fi dead zone in Girls Hostel A Study Room',
      description: 'Signal drops completely inside study room wing.',
      category: ISSUE_CATEGORIES.WIFI_NETWORK,
      loc: locations.HOSTEL_A,
      floor: '1st Floor',
      roomOrArea: 'Study Room',
      normalizedKey: 'girls_hostel_a|1st_floor|study_room',
      keywords: ['wifi', 'signal', 'dead', 'study', 'room'],
      status: ISSUE_STATUSES.RESOLVED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 36,
      priorityBreakdown: { safety: 0, affectedUsers: 12, category: 12, location: 12, age: 0, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.CLASSROOM_FLOOR,
      assignedDepartmentId: departments.IT_NET._id,
      assignedStaffName: 'Ananya Deshmukh',
      reportCount: 1,
      createdBy: priya._id,
      createdAt: hoursAgo(96),
      resolvedAt: hoursAgo(82),
    },
    {
      issueKey: 'CMP-1012',
      title: 'Leaking tap in CS Block Ground Floor Washroom',
      description: 'Push tap stuck open wasting clean water continuously.',
      category: ISSUE_CATEGORIES.PLUMBING,
      loc: locations.CS_BLOCK,
      floor: 'Ground Floor',
      roomOrArea: 'Gents Washroom',
      normalizedKey: 'cs_block|ground_floor|gents_washroom',
      keywords: ['tap', 'leak', 'water', 'washroom'],
      status: ISSUE_STATUSES.RESOLVED,
      priorityLevel: PRIORITY_LEVELS.MEDIUM,
      priorityScore: 33,
      priorityBreakdown: { safety: 0, affectedUsers: 4, category: 14, location: 15, age: 0, duplicates: 0 },
      safetyHazard: false,
      affectedScope: AFFECTED_SCOPES.INDIVIDUAL,
      assignedDepartmentId: departments.PLUMB._id,
      assignedStaffName: 'Suresh Patil',
      reportCount: 1,
      createdBy: aarav._id,
      createdAt: hoursAgo(72),
      resolvedAt: hoursAgo(68),
    },
  ];

  let reportCounter = 0;

  for (const item of issueSeeds) {
    const timeline = [
      {
        action: 'CREATED',
        status: ISSUE_STATUSES.REPORTED,
        note: `Issue reported at ${item.loc.building}, ${item.floor} (${item.roomOrArea})`,
        actorId: item.createdBy,
        actorName: item.createdBy.equals(aarav._id) ? aarav.name : priya.name,
        actorRole: ROLES.STUDENT,
        createdAt: item.createdAt,
      },
    ];

    if (item.assignedDepartmentId) {
      timeline.push({
        action: 'ASSIGNED',
        status: ISSUE_STATUSES.ASSIGNED,
        note: `Assigned to ${item.assignedStaffName || 'Maintenance Team'}`,
        actorId: authority._id,
        actorName: authority.name,
        actorRole: ROLES.AUTHORITY,
        createdAt: new Date(item.createdAt.getTime() + 60 * 60 * 1000),
      });
    }

    if (item.status === ISSUE_STATUSES.IN_PROGRESS || item.status === ISSUE_STATUSES.RESOLVED) {
      timeline.push({
        action: 'STATUS_UPDATED',
        status: ISSUE_STATUSES.IN_PROGRESS,
        note: 'Technician dispatched to inspect and repair.',
        actorId: authority._id,
        actorName: authority.name,
        actorRole: ROLES.AUTHORITY,
        createdAt: new Date(item.createdAt.getTime() + 2 * 60 * 60 * 1000),
      });
    }

    if (item.status === ISSUE_STATUSES.RESOLVED && item.resolvedAt) {
      timeline.push({
        action: 'RESOLVED',
        status: ISSUE_STATUSES.RESOLVED,
        note: 'Repair verified and completed.',
        actorId: authority._id,
        actorName: authority.name,
        actorRole: ROLES.AUTHORITY,
        createdAt: item.resolvedAt,
      });
    }

    const issueDoc = await Issue.create({
      issueKey: item.issueKey,
      title: item.title,
      description: item.description,
      category: item.category,
      location: {
        locationId: item.loc._id,
        building: item.loc.building,
        floor: item.floor,
        roomOrArea: item.roomOrArea,
        normalizedKey: item.normalizedKey,
      },
      keywords: item.keywords,
      status: item.status,
      priorityLevel: item.priorityLevel,
      priorityScore: item.priorityScore,
      priorityBreakdown: item.priorityBreakdown,
      safetyHazard: item.safetyHazard,
      affectedScope: item.affectedScope,
      assignedDepartmentId: item.assignedDepartmentId,
      assignedStaffName: item.assignedStaffName,
      reportCount: item.reportCount,
      createdBy: item.createdBy,
      timeline,
      resolvedAt: item.resolvedAt,
      createdAt: item.createdAt,
      updatedAt: item.resolvedAt || item.createdAt,
    });

    await IssueReport.create({
      issueId: issueDoc._id,
      reporterId: item.createdBy,
      title: item.title,
      description: item.description,
      category: item.category,
      location: {
        locationId: item.loc._id,
        building: item.loc.building,
        floor: item.floor,
        roomOrArea: item.roomOrArea,
      },
      isPrimary: true,
      linkType: REPORT_LINK_TYPES.ORIGINAL,
      createdAt: item.createdAt,
    });
    reportCounter += 1;

    if (item.extraReports) {
      for (const extra of item.extraReports) {
        const extraTime = hoursAgo(extra.hrsAgo);
        await IssueReport.create({
          issueId: issueDoc._id,
          reporterId: extra.reporter._id,
          title: extra.title,
          description: extra.description,
          category: item.category,
          location: {
            locationId: item.loc._id,
            building: item.loc.building,
            floor: item.floor,
            roomOrArea: item.roomOrArea,
          },
          isPrimary: false,
          linkType: REPORT_LINK_TYPES.AUTO_SUGGESTED_ACCEPTED,
          similarityScore: extra.score,
          createdAt: extraTime,
        });
        reportCounter += 1;
      }
    }
  }

  // 5. Seed starter notifications
  const cmp1001 = await Issue.findOne({ issueKey: 'CMP-1001' });
  const cmp1012 = await Issue.findOne({ issueKey: 'CMP-1012' });
  if (cmp1001 && cmp1012) {
    await Notification.insertMany([
      {
        userId: aarav._id,
        issueId: cmp1001._id,
        issueKey: cmp1001.issueKey,
        title: 'Issue In Progress',
        message: 'CMP-1001 (CS Block 3rd Floor Wi-Fi) is now In Progress with IT & Campus Network.',
        isRead: false,
      },
      {
        userId: aarav._id,
        issueId: cmp1012._id,
        issueKey: cmp1012.issueKey,
        title: 'Issue Resolved',
        message: 'CMP-1012 (Leaking tap in CS Block Ground Floor Washroom) has been resolved.',
        isRead: true,
      },
    ]);
  }

  console.log('Seed completed successfully:', {
    departments: Object.keys(departments).length,
    locations: Object.keys(locations).length,
    users: Object.keys(users).length,
    issues: issueSeeds.length,
    issueReports: reportCounter,
  });

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
