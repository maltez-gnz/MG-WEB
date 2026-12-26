import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { configureApp } from '../src/app.setup';

describe('Inquiries (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminEmail: string;
  let adminPassword: string;
  let token: string;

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

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(201);

    token = loginRes.body.access_token;

    await prisma.inquiry.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /inquiries without token returns 201 (public)', async () => {
    const res = await request(app.getHttpServer())
      .post('/inquiries')
      .send({
        name: 'Ana',
        email: 'ana@ejemplo.com',
        message: 'Hola, quiero informacion',
      })
      .expect(201);

    expect(res.body).toMatchObject({
      name: 'Ana',
      email: 'ana@ejemplo.com',
      status: 'new',
    });
  });

  it('POST /inquiries with invalid email returns 400', async () => {
    await request(app.getHttpServer())
      .post('/inquiries')
      .send({ name: 'Luis', email: 'no-es-email', message: 'Hola' })
      .expect(400);
  });

  it('GET /inquiries without token returns 401 (protected)', async () => {
    await request(app.getHttpServer()).get('/inquiries').expect(401);
  });

  it('GET /inquiries with token returns 200', async () => {
    await request(app.getHttpServer())
      .get('/inquiries')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });

  it('PATCH /inquiries/:id updates status with a valid value', async () => {
    const created = await prisma.inquiry.create({
      data: {
        name: 'Pedro',
        email: 'pedro@ejemplo.com',
        message: 'Consulta',
      },
    });

    const res = await request(app.getHttpServer())
      .patch(`/inquiries/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'read' })
      .expect(200);

    expect(res.body.status).toBe('read');
  });

  it('PATCH /inquiries/:id with invalid status returns 400', async () => {
    const created = await prisma.inquiry.create({
      data: {
        name: 'Maria',
        email: 'maria@ejemplo.com',
        message: 'Consulta',
      },
    });

    await request(app.getHttpServer())
      .patch(`/inquiries/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'inventado' })
      .expect(400);
  });

  it('DELETE /inquiries/:id returns 204', async () => {
    const created = await prisma.inquiry.create({
      data: {
        name: 'Carlos',
        email: 'carlos@ejemplo.com',
        message: 'Consulta',
      },
    });

    await request(app.getHttpServer())
      .delete(`/inquiries/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});
