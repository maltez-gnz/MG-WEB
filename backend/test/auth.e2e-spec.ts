import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { configureApp } from '../src/app.setup';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminEmail: string;
  let adminPassword: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);

    adminEmail = process.env.ADMIN_EMAIL as string;
    adminPassword = process.env.ADMIN_PASSWORD as string;

    const passwordHash = await hash(adminPassword, 10);

    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { passwordHash },
      create: { email: adminEmail, passwordHash, role: 'admin' },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /auth/login with valid credentials returns 201 and a token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(201);

    expect(res.body).toHaveProperty('access_token');
    expect(typeof res.body.access_token).toBe('string');
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      email: adminEmail,
      role: 'admin',
    });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('POST /auth/login with wrong password returns 401', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminEmail, password: 'wrong-password' })
      .expect(401);
  });

  it('POST /auth/login with unknown email returns 401', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'no-existe@test.local', password: adminPassword })
      .expect(401);
  });

  it('GET /services without token returns 200 (public route)', async () => {
    await request(app.getHttpServer()).get('/services').expect(200);
  });

  it('GET /inquiries without token returns 401 (protected route)', async () => {
    await request(app.getHttpServer()).get('/inquiries').expect(401);
  });
});
