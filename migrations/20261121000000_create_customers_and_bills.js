exports.up = async (knex) => {
  await knex.schema.createTable('customers', (t) => {
    t.increments('id');
    t.string('account_no', 20).notNullable().unique();
    t.string('name', 100).notNullable();
    t.string('address', 200).notNullable();
    t.string('status', 20).notNullable().defaultTo('active');
    t.timestamps(true, true);
  });

  await knex.schema.createTable('bills', (t) => {
    t.increments('id');
    t.integer('customer_id').unsigned().notNullable()
      .references('id').inTable('customers').onDelete('CASCADE');
    t.string('period', 7).notNullable();                 // "2026-11"
    t.integer('previous_reading').notNullable();
    t.integer('current_reading').notNullable();
    t.integer('consumption').notNullable();
    t.decimal('amount', 10, 2).notNullable();            // money: DECIMAL, never FLOAT
    t.string('status', 10).notNullable().defaultTo('unpaid');
    t.date('due_date').notNullable();
    t.timestamp('paid_at').nullable();
    t.timestamps(true, true);
    t.unique(['customer_id', 'period']);                 // rule R6: one bill per month
    t.index(['status', 'due_date']);                     // dashboard and overdue job (N2)
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTable('bills');
  await knex.schema.dropTable('customers');
};
