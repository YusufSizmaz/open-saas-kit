import { generate } from 'kysely-codegen';

async function main() {
  const url = process.env['DATABASE_URL'];
  if (!url) {
    console.error('DATABASE_URL environment variable is required');
    process.exit(1);
  }

  await generate({
    url,
    outFile: './src/types.generated.ts',
    dialect: 'postgres',
    camelCase: false,
  });

  console.log('Types generated successfully!');
}

main();
