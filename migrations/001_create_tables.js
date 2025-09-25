exports.up = async function(knex) {
  // Instructors
  await knex.schema.createTable('instructors', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
  });

  // Students
  await knex.schema.createTable('students', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
  });

  // Courses
  await knex.schema.createTable('courses', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.text('description');
    table.integer('instructor_id').unsigned().references('id').inTable('instructors').onDelete('RESTRICT');
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });

  // Course prerequisites (many-to-many: course -> prerequisite course)
  await knex.schema.createTable('course_prerequisites', (table) => {
    table.integer('course_id').unsigned().notNullable().references('id').inTable('courses').onDelete('CASCADE');
    table.integer('prerequisite_id').unsigned().notNullable().references('id').inTable('courses').onDelete('RESTRICT');
    table.primary(['course_id', 'prerequisite_id']);
  });

  // Enrollments
  await knex.schema.createTable('enrollments', (table) => {
    table.increments('id').primary();
    table.integer('student_id').unsigned().notNullable().references('id').inTable('students').onDelete('CASCADE');
    table.integer('course_id').unsigned().notNullable().references('id').inTable('courses').onDelete('RESTRICT');
    table.timestamp('enrolled_at').defaultTo(knex.fn.now());
    table.unique(['student_id','course_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('enrollments');
  await knex.schema.dropTableIfExists('course_prerequisites');
  await knex.schema.dropTableIfExists('courses');
  await knex.schema.dropTableIfExists('students');
  await knex.schema.dropTableIfExists('instructors');
};
