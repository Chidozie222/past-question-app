import { PrismaClient, QuestionType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminPw = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pastq.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@pastq.com', password: adminPw, role: 'ADMIN' },
  });

  // Student user
  const studentPw = await bcrypt.hash('student123', 12);
  await prisma.user.upsert({
    where: { email: 'student@pastq.com' },
    update: {},
    create: { name: 'Test Student', email: 'student@pastq.com', password: studentPw },
  });

  // Course
  const course = await prisma.course.upsert({
    where: { code: 'CSC101' },
    update: {},
    create: { code: 'CSC101', title: 'Introduction to Computer Science' },
  });

  // Paper
  const paper = await prisma.paper.upsert({
    where: { courseId_year: { courseId: course.id, year: 2023 } },
    update: {},
    create: { courseId: course.id, year: 2023, duration: 90, totalMarks: 100 },
  });

  // Questions
  await prisma.question.createMany({
    skipDuplicates: true,
    data: [
      {
        paperId: paper.id,
        type: QuestionType.OBJECTIVE,
        text: 'What does CPU stand for?',
        options: ['A. Central Processing Unit', 'B. Computer Personal Unit', 'C. Central Program Unit', 'D. Core Processing Unit'],
        correctOption: 'A',
        explanation: 'CPU stands for Central Processing Unit, the brain of a computer.',
        marks: 10,
        order: 1,
      },
      {
        paperId: paper.id,
        type: QuestionType.OBJECTIVE,
        text: 'Which of the following is an example of an operating system?',
        options: ['A. Microsoft Word', 'B. Ubuntu', 'C. Google Chrome', 'D. Visual Studio Code'],
        correctOption: 'B',
        explanation: 'Ubuntu is a Linux-based operating system.',
        marks: 10,
        order: 2,
      },
      {
        paperId: paper.id,
        type: QuestionType.THEORY,
        text: 'Explain the difference between RAM and ROM.',
        modelAnswer: 'RAM (Random Access Memory) is volatile memory used for temporary data storage during program execution. ROM (Read-Only Memory) is non-volatile and stores permanent data like firmware.',
        marks: 20,
        order: 3,
      },
    ],
  });

  console.log('✅ Seed complete');
  console.log('  Admin:', admin.email, '/ admin123');
  console.log('  Student: student@pastq.com / student123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
