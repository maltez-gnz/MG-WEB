import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { configureApp } from '../src/app.setup';

describe('Projects (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminEmail: string;
  let adminPassword: string;
  let token: string;
  let serviceId: number;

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

    await prisma.project.deleteMany();
    await prisma.service.deleteMany();

    const service = await prisma.service.create({
      data: { title: 'Servicio base para proyectos' },
    });
    serviceId = service.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /projects without token returns 200 (public)', async () => {
    await request(app.getHttpServer()).get('/projects').expect(200);
  });

  it('POST /projects without token returns 401', async () => {
    await request(app.getHttpServer())
      .post('/projects')
      .send({ title: 'Sin token' })
      .expect(401);
  });

  it('POST /projects with token and valid serviceId returns 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Proyecto valido', serviceId })
      .expect(201);

    expect(res.body).toMatchObject({
      id: expect.any(Number),
      title: 'Proyecto valido',
      serviceId,
    });
  });

  it('POST /projects with non-existent serviceId returns 400 (Prisma P2003 filter)', async () => {
    const res = await request(app.getHttpServer())
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Proyecto sin servicio', serviceId: 999999 })
      .expect(400);

    expect(res.body.message).toBe('The specified service does not exist');
  });

  it('POST /projects with invalid projectUrl returns 400', async () => {
    await request(app.getHttpServer())
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Proyecto url invalida', projectUrl: 'foto.jpg' })
      .expect(400);
  });

  it('GET /projects/999999 returns 404', async () => {
    await request(app.getHttpServer()).get('/projects/999999').expect(404);
  });

  it('PATCH /projects/:id updates a project', async () => {
    const created = await prisma.project.create({
      data: { title: 'Para actualizar' },
    });

    const res = await request(app.getHttpServer())
      .patch(`/projects/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Actualizado' })
      .expect(200);

    expect(res.body.title).toBe('Actualizado');
  });

  it('DELETE /projects/:id returns 204 and removes the project', async () => {
    const created = await prisma.project.create({
      data: { title: 'Para borrar' },
    });

    await request(app.getHttpServer())
      .delete(`/projects/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);

    const found = await prisma.project.findUnique({
      where: { id: created.id },
    });
    expect(found).toBeNull();
  });
});
