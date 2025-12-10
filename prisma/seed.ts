// prisma/seed.ts (or wherever you keep your seed file)
import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  //
  // 1. Create or get Admin role
  //
  const role = await prisma.role.upsert({
    where: {
      // assumes `name` is unique in Role model
      name: process.env.ADMIN_ROLE_NAME || 'admin',
    },
    update: {},
    create: {
      name: process.env.ADMIN_ROLE_NAME || 'admin',
      description: 'Admin role',
    },
  });

  //
  // 2. Create or get Admin user
  //
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASS || 'admin321', 10);
  const adminUser = await prisma.user.upsert({
    where: {
      // `email` should be unique in User model
      email: adminEmail,
    },
    update: {},
    create: {
      name: process.env.ADMIN_NAME || 'admin',
      email: adminEmail,
      password: hashedPassword,
      isActive: true,
    },
  });

  //
  // 3. Attach admin role to admin user
  //
  // If you have a unique constraint on (userId, roleId),
  // name it `userId_roleId` and this upsert will work.
  // Otherwise you can change this to `create` instead.
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: role.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: role.id,
    },
  });

  //
  // 4. Define modules + permissions
  //    Each permission is { name, description }
  //
  const modulesWithPermissions: {
    name: string;
    description: string;
    permissions: { name: string; description: string }[];
  }[] = [
    {
      name: 'Users',
      description: 'Users module',
      permissions: [
        { name: 'users.create', description: 'Create user' },
        { name: 'users.read', description: 'View users' },
        { name: 'users.update', description: 'Update user' },
        { name: 'users.delete', description: 'Delete user' },
      ],
    },
    {
      name: 'Roles',
      description: 'Roles module',
      permissions: [
        { name: 'roles.create', description: 'Create role' },
        { name: 'roles.read', description: 'View roles' },
        { name: 'roles.update', description: 'Update role' },
        { name: 'roles.delete', description: 'Delete role' },
      ],
    },
    {
      name: 'Assign roles',
      description: 'Assign roles module',
      permissions: [
        {
          name: 'assignRoles.create',
          description: 'Assign role to user',
        },
        {
          name: 'assignRoles.read',
          description: 'View user-role assignments',
        },
        {
          name: 'assignRoles.update',
          description: 'Update user-role assignment',
        },
        {
          name: 'assignRoles.delete',
          description: 'Remove role from user',
        },
      ],
    },
    {
      name: 'Modules',
      description: 'Modules module',
      permissions: [
        { name: 'modules.create', description: 'Create module' },
        { name: 'modules.read', description: 'View modules' },
        { name: 'modules.update', description: 'Update module' },
        { name: 'modules.delete', description: 'Delete module' },
      ],
    },
    {
      name: 'Permissions',
      description: 'Permissions module',
      permissions: [
        { name: 'permissions.create', description: 'Create permission' },
        { name: 'permissions.read', description: 'View permissions' },
        { name: 'permissions.update', description: 'Update permission' },
        { name: 'permissions.delete', description: 'Delete permission' },
      ],
    },
    {
      name: 'Assign permissions',
      description: 'Assign permissions module',
      permissions: [
        {
          name: 'assignPermissions.create',
          description: 'Assign permission to role',
        },
        {
          name: 'assignPermissions.read',
          description: 'View role-permission assignments',
        },
        {
          name: 'assignPermissions.update',
          description: 'Update role-permission assignment',
        },
        {
          name: 'assignPermissions.delete',
          description: 'Remove permission from role',
        },
      ],
    },
    {
      name: 'Categories',
      description: 'Categories module',
      permissions: [
        { name: 'categories.create', description: 'Create category' },
        { name: 'categories.read', description: 'View categories' },
        { name: 'categories.update', description: 'Update category' },
        { name: 'categories.delete', description: 'Delete category' },
      ],
    },
    {
      name: 'Products',
      description: 'Products module',
      permissions: [
        { name: 'products.create', description: 'Create product' },
        { name: 'products.read', description: 'View products' },
        { name: 'products.update', description: 'Update product' },
        { name: 'products.delete', description: 'Delete product' },
      ],
    },
    {
      name: 'Customers',
      description: 'Customers module',
      permissions: [
        { name: 'customers.create', description: 'Create customer' },
        { name: 'customers.read', description: 'View customers' },
        { name: 'customers.update', description: 'Update customer' },
        { name: 'customers.delete', description: 'Delete customer' },
      ],
    },
    {
      name: 'Tag',
      description: 'Tag module',
      permissions: [
        { name: 'tag.create', description: 'Create tag' },
        { name: 'tag.read', description: 'View tags' },
        { name: 'tag.update', description: 'Update tag' },
        { name: 'tag.delete', description: 'Delete tag' },
      ],
    },
  ];

  //
  // 5. Create modules + permissions and collect all permission IDs
  //
  const allPermissions: { id: number; name: string }[] = [];

  for (const m of modulesWithPermissions) {
    // Create module (or get it if already exists)
    const module = await prisma.module.upsert({
      where: { name: m.name }, // `name` is unique in Module model
      update: {},
      create: {
        name: m.name,
        description: m.description,
      },
    });

    // Create permissions for this module
    await prisma.permission.createMany({
      data: m.permissions.map((perm) => ({
        name: perm.name,
        description: perm.description,
        moduleId: module.id,
      })),
      skipDuplicates: true, // ignore if permission already exists
    });

    // Fetch permissions (to get their IDs for role-permission linking)
    const createdPerms = await prisma.permission.findMany({
      where: {
        name: { in: m.permissions.map((p) => p.name) },
      },
      select: {
        id: true,
        name: true,
      },
    });

    allPermissions.push(...createdPerms);
  }

  //
  // 6. Give all permissions to admin role
  //
  await prisma.rolePermission.createMany({
    data: allPermissions.map((perm) => ({
      roleId: role.id,
      permissionId: perm.id,
    })),
    skipDuplicates: true, // in case you run seed multiple times
  });

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
