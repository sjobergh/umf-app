# UMf Shared

Shared schemas and types for the UMf project, using Zod for validation.

## Features

- Zod schemas for request and response validation
- Shared types for consistent API contracts
- Reusable validation logic
- TypeScript type safety

## Project Structure

```
src/
├── schemas/
│   ├── users/
│   │   ├── userCreate.schema.ts
│   │   ├── userUpdate.schema.ts
│   │   └── userGet.schema.ts
│   ├── error.schema.ts
│   └── response.schema.ts
├── types/
│   └── index.ts
└── schemas/index.ts
```

## Usage

### Importing Schemas

```typescript
import { userCreateSchema, UserCreateInput, UserCreateOutput } from 'umf-shared/schemas/users';

// Validate input
const validationResult = userCreateSchema.safeParse(userData);
if (!validationResult.success) {
  // Handle validation error
  console.error(validationResult.error);
}

// Get typed data
const userData: UserCreateInput = { name: 'John', email: 'john@example.com' };
```

### Importing Types

```typescript
import { ApiResponse, ApiSuccessResponse, ApiErrorResponse } from 'umf-shared/types';

// Use typed responses
const response: ApiSuccessResponse<UserData> = {
  success: true,
  data: userData
};
```

## Available Schemas

### User Schemas
- `userCreateSchema` - For creating new users
- `userUpdateSchema` - For updating existing users
- `userGetSchema` - For retrieving single user data
- `userGetListSchema` - For retrieving lists of users

### Response Schemas
- `successResponseSchema` - For successful API responses
- `errorResponseSchema` - For error responses
- `validationErrorResponseSchema` - For validation errors

## Development

### Build
```bash
npm run build
```

### Development Watch
```bash
npm run dev
```

### Linting
```bash
npm run lint
npm run lint:fix
```