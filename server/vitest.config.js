import dotenv from 'dotenv';
import { defineConfig } from 'vitest/config';

const { parsed } = dotenv.config({ path: '.env.test' });

export default defineConfig({
  test: { env: parsed, fileParallelism: false },
});