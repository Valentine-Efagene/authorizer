import * as dotenv from 'dotenv';
dotenv.config({ path: '.test.env' });

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { RolePolicyService } from '../src/role-policy/role-policy.service';
import { Repository } from 'typeorm';
import { RolePolicy } from '../src/role-policy/role-policy.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Effect } from '../src/role-policy/role-policy.dto';

describe('RolePolicyController (e2e)', () => {
  let app: INestApplication;
  let repo: Repository<RolePolicy>;

  const ADMIN_TOKEN =
    'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxMTIsInJvbGVzIjpbImFkbWluIiwidXNlciJdLCJpYXQiOjE3NjAwMjAxNzgsImV4cCI6MTc2MDAzNDU3OH0.w0kw1JgtaKafmd09lLrXAZcu6ddXop7lWa6TDtyyyk';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();

    repo = moduleFixture.get<Repository<RolePolicy>>(getRepositoryToken(RolePolicy));
  });

  afterAll(async () => {
    await app.close();
  });

  const baseUrl = '/role-policies';

  const validPolicy = {
    version: '1',
    statements: [
      {
        effect: Effect.ALLOW,
        resources: [
          { path: '/users', methods: ['GET', 'POST'] },
          { path: '/users/:id', methods: ['GET', 'PATCH'] },
        ],
      },
      {
        effect: Effect.DENY,
        resources: [{ path: '/admin/*', methods: ['DELETE'] }],
      },
    ],
  };

  const invalidPolicy = {
    version: '1',
    // Missing statements
  };

  let createdId: number;

  // -------------------------------------------------------------
  // CRUD TESTS
  // -------------------------------------------------------------
  it('POST /role-policies → creates a new policy', async () => {
    const res = await request(app.getHttpServer())
      .post(baseUrl)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send({
        roleName: 'admin',
        policy: validPolicy,
        isActive: true,
      });

    expect(res.status).toBe(HttpStatus.CREATED);
    expect(res.body).toHaveProperty('id');
    expect(res.body.roleName).toBe('admin');
    createdId = res.body.id;
  });

  it('POST /role-policies → rejects invalid policy schema', async () => {
    const res = await request(app.getHttpServer())
      .post(baseUrl)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send({
        roleName: 'bad_policy_role',
        policy: invalidPolicy,
      });

    expect(res.status).toBe(HttpStatus.BAD_REQUEST);
    expect(res.body.message).toContain("policy.statements should not be empty");
  });

  it('GET /role-policies → lists all policies', async () => {
    const res = await request(app.getHttpServer())
      .get(baseUrl)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`);

    expect(res.status).toBe(HttpStatus.OK);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /role-policies/:id → fetches one policy', async () => {
    const res = await request(app.getHttpServer())
      .get(`${baseUrl}/${createdId}`)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`);

    expect(res.status).toBe(HttpStatus.OK);
    expect(res.body.id).toBe(createdId);
    expect(res.body.roleName).toBe('admin');
  });

  it('PATCH /role-policies/:id → updates an existing policy', async () => {
    const updatedPolicy = {
      statements: [
        {
          effect: 'Allow',
          resources: [
            { path: '/users', methods: ['GET', 'POST', 'DELETE'] },
          ],
        },
      ],
    };

    const res = await request(app.getHttpServer())
      .patch(`${baseUrl}/${createdId}`)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send({
        policy: updatedPolicy,
        isActive: true,
      });

    expect(res.status).toBe(HttpStatus.OK);
    expect(res.body.policy.statements[0].resources[0].methods).toContain('DELETE');
  });

  it('PATCH /role-policies/:id → rejects invalid policy on update', async () => {
    const res = await request(app.getHttpServer())
      .patch(`${baseUrl}/${createdId}`)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send({
        policy: { nonsense: true },
      });

    expect(res.status).toBe(HttpStatus.BAD_REQUEST);
    expect(res.body.message).toContain('policy.statements should not be empty');
  });

  it('DELETE /role-policies/:id → deletes a policy', async () => {
    const res = await request(app.getHttpServer())
      .delete(`${baseUrl}/${createdId}`)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`);

    expect(res.status).toBe(HttpStatus.OK);

    const found = await repo.findOne({ where: { id: createdId } });
    expect(found).toBeNull();
  });

  // -------------------------------------------------------------
  // AUTHORIZATION LOGIC TESTS (isAuthorized)
  // -------------------------------------------------------------
  describe('Policy Validation (new schema)', () => {
    beforeAll(async () => {
      await repo.clear();
      const policy = repo.create({
        roleName: 'admin',
        policy: validPolicy,
        isActive: true,
      });
      await repo.save(policy);
    });

    const run = async (method: string, path: string) => {
      const service = app.get(RolePolicyService);
      return service.isAuthorized(
        [validPolicy],
        method,
        path,
      );
    };

    it('allows GET /users', async () => {
      const allowed = await run('GET', '/users');
      expect(allowed).toBe(true);
    });

    it('allows PATCH /users/:id', async () => {
      const allowed = await run('PATCH', '/users/42');
      expect(allowed).toBe(true);
    });

    it('denies DELETE /admin/settings', async () => {
      const denied = await run('DELETE', '/admin/settings');
      expect(denied).toBe(false);
    });

    it('denies POST /admin/settings (not explicitly allowed)', async () => {
      const denied = await run('POST', '/admin/settings');
      expect(denied).toBe(false);
    });

    it('denies GET /unknown (not listed)', async () => {
      const denied = await run('GET', '/unknown');
      expect(denied).toBe(false);
    });

    it('denies nested DELETE /admin/logs/2025 (wildcard match)', async () => {
      const denied = await run('DELETE', '/admin/logs/2025');
      expect(denied).toBe(false);
    });

    it('is case-insensitive for HTTP methods', async () => {
      const allowed = await run('get', '/users');
      expect(allowed).toBe(true);
    });
  });
});
