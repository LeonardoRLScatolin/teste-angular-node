import { sequelize, User, Activity } from '../../src/models';
import { activityService } from '../../src/services/activity.service';
import { hash } from 'bcryptjs';
import { Role } from '../../src/types';

let userId: string;
const role: Role = 'user';

beforeAll(async () => {
  await sequelize.sync({ force: true });
  const user = await User.create({
    name: 'Test',
    email: 'test@test.com',
    password: await hash('pass', 10),
    phone: '11999999999',
    street: 'Rua Test',
    number: '1',
    city: 'SP',
    role: 'user',
    status: 'active',
  });
  userId = user.id;
});

afterEach(() => Activity.destroy({ where: {} }));

const validActivity = {
  name: 'Task',
  description: 'Do something',
  startDate: '2025-01-01',
  endDate: '2025-01-31',
};

describe('ActivityService', () => {
  it('should create an activity', async () => {
    const activity = await activityService.create(userId, role, validActivity);
    expect(activity.name).toBe(validActivity.name);
    expect(activity.userId).toBe(userId);
  });

  it('should list activities by user', async () => {
    await activityService.create(userId, role, validActivity);
    const list = await activityService.findAll(userId, role);
    expect(list).toHaveLength(1);
  });

  it('should find activity by id', async () => {
    const created = await activityService.create(userId, role, validActivity);
    const found = await activityService.findById(created.id, userId, role);
    expect(found.id).toBe(created.id);
  });

  it('should update an activity', async () => {
    const created = await activityService.create(userId, role, validActivity);
    const updated = await activityService.update(created.id, userId, role, { name: 'Updated' });
    expect(updated.name).toBe('Updated');
  });

  it('should delete an activity', async () => {
    const created = await activityService.create(userId, role, validActivity);
    await activityService.remove(created.id, userId, role);
    const list = await activityService.findAll(userId, role);
    expect(list).toHaveLength(0);
  });

  it('should throw 404 for non-existent activity', async () => {
    await expect(activityService.findById('non-existent', userId, role)).rejects.toMatchObject({
      status: 404,
    });
  });
});
