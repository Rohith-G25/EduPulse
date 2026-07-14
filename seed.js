import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

import Student from './models/Student.js';
import Course from './models/Course.js';
import Sentiment from './models/Sentiment.js';
import Question from './models/Question.js';
import User from './models/User.js';
import Assignment from './models/Assignment.js';
import LeaveRequest from './models/LeaveRequest.js';
import Event from './models/Event.js';
import Announcement from './models/Announcement.js';
import Timetable from './models/Timetable.js';
import Subject from './models/Subject.js';
import Class from './models/Class.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edupulse';

const seedDatabase = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully for seeding.');

    // Read db.json
    if (!fs.existsSync(dbPath)) {
      console.error('db.json not found! Cannot seed database.');
      process.exit(1);
    }

    const data = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

    // Clear existing collections
    console.log('Clearing existing data...');
    await Student.deleteMany({});
    await Course.deleteMany({});
    await Sentiment.deleteMany({});
    await Question.deleteMany({});
    await User.deleteMany({});
    await Assignment.deleteMany({});
    await LeaveRequest.deleteMany({});
    await Event.deleteMany({});
    await Announcement.deleteMany({});
    await Timetable.deleteMany({});
    await Subject.deleteMany({});
    await Class.deleteMany({});
    console.log('Collections cleared.');

    // Seed Students
    if (data.students && data.students.length > 0) {
      console.log(`Seeding ${data.students.length} students...`);
      await Student.insertMany(data.students);
    }

    // Seed Courses
    if (data.courses && data.courses.length > 0) {
      console.log(`Seeding ${data.courses.length} courses...`);
      await Course.insertMany(data.courses);
    }

    // Seed Sentiment
    if (data.sentimentVotes) {
      console.log('Seeding sentiment votes...');
      await Sentiment.create({
        Excited: data.sentimentVotes.Excited || 0,
        Focused: data.sentimentVotes.Focused || 0,
        Confused: data.sentimentVotes.Confused || 0,
        Bored: data.sentimentVotes.Bored || 0
      });
    } else {
      await Sentiment.create({});
    }

    // Seed Questions
    if (data.questions && data.questions.length > 0) {
      console.log(`Seeding ${data.questions.length} questions...`);
      await Question.insertMany(data.questions);
    }

    // Seed Users (Hash Passwords first)
    if (data.users && data.users.length > 0) {
      console.log(`Seeding ${data.users.length} users with password hashing...`);
      const hashedUsers = await Promise.all(data.users.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        return {
          ...user,
          password: hashedPassword
        };
      }));
      await User.insertMany(hashedUsers);
    }

    // Seed Assignments
    if (data.assignments && data.assignments.length > 0) {
      console.log(`Seeding ${data.assignments.length} assignments...`);
      await Assignment.insertMany(data.assignments);
    }

    // Seed Leave Requests
    if (data.leaveRequests && data.leaveRequests.length > 0) {
      console.log(`Seeding ${data.leaveRequests.length} leave requests...`);
      await LeaveRequest.insertMany(data.leaveRequests);
    }

    // Seed Timetables
    if (data.timetable && data.timetable.length > 0) {
      console.log(`Seeding ${data.timetable.length} timetable entries...`);
      await Timetable.insertMany(data.timetable);
    }

    // Seed Announcements
    if (data.announcements && data.announcements.length > 0) {
      console.log(`Seeding ${data.announcements.length} announcements...`);
      await Announcement.insertMany(data.announcements);
    }

    // Seed Events
    if (data.events && data.events.length > 0) {
      console.log(`Seeding ${data.events.length} events...`);
      await Event.insertMany(data.events);
    }

    // Seed Subjects
    if (data.subjects && data.subjects.length > 0) {
      console.log(`Seeding ${data.subjects.length} subjects...`);
      await Subject.insertMany(data.subjects);
    }

    // Seed Classes
    if (data.classes && data.classes.length > 0) {
      console.log(`Seeding ${data.classes.length} classes...`);
      await Class.insertMany(data.classes);
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
