import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { email: 'owner@example.com' },
    update: {},
    create: {
      email: 'owner@example.com',
      name: 'Owner',
      brandProfile: {
        create: {
          headline: 'AI-powered LinkedIn content creator',
          audience: 'Founders, creators, and professionals',
          contentPillars: ['AI tools', 'LinkedIn growth', 'Founder lessons'],
          brandColors: ['#0A66C2', '#111827', '#F8FAFC'],
        },
      },
    },
  });

  await prisma.post.upsert({
    where: { id: 'seed-draft-post' },
    update: {},
    create: {
      id: 'seed-draft-post',
      userId: owner.id,
      title: 'Welcome draft',
      format: 'THOUGHT_LEADERSHIP',
      tone: 'FOUNDER',
      content:
        'Building a useful LinkedIn content system starts with one repeatable workflow: capture ideas, generate strong drafts, edit with intent, then publish when the timing is right.',
      versions: {
        create: {
          content:
            'Building a useful LinkedIn content system starts with one repeatable workflow: capture ideas, generate strong drafts, edit with intent, then publish when the timing is right.',
          reason: 'Seed draft',
        },
      },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
