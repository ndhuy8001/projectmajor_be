projectmajor_be/
├── .gitignore
├── .prettierrc
├── cli-command.md
├── eslint.config.mjs
├── nest-cli.json
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── tsconfig.build.json
├── src/
│   ├── app.controller.spec.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   ├── main.ts
│   ├── test.md
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── cookies.decorator.ts
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── enums/
│   │   │   └── role.enum.d.ts
│   │   ├── filters/
│   │   │   └── all-exceptions.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   ├── interfaces/
│   │   │   ├── authenticatedRequest.d.ts
│   │   │   ├── express.d.ts
│   │   │   ├── googleUser.d.ts
│   │   │   ├── jwtAuthRequest.d.ts
│   │   │   └── jwtPayload.d.ts
│   │   ├── middleware/
│   │   │   └── logger.middleware.ts
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   └── utils/
│   │       ├── generate-username.util.ts
│   │       └── parse-time-to-ms.util.ts
│   ├── config/
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   ├── index.ts
│   │   └── token.config.ts
│   ├── database/
│   │   └── database.module.ts
│   └── modules/
│       ├── auth/
│       │   ├── auth.controller.ts
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts
│       │   ├── cookie.service.ts
│       │   ├── dto/
│       │   │   ├── login-request.dto.ts
│       │   │   ├── login-response.dto.ts
│       │   │   ├── signup-request.dto.ts
│       │   │   └── verify-signup-otp.dto.ts
│       │   ├── schemas/
│       │   │   └── refresh-token.schema.ts
│       │   └── strategies/
│       │       ├── goole.strategy.ts
│       │       └── jwt.strategy.ts
│       ├── tours/
│       │   ├── tours.controller.ts
│       │   ├── tours.module.ts
│       │   ├── tours.repository.ts
│       │   ├── tours.service.ts
│       │   ├── dto/
│       │   │   ├── create-tour.dto.ts
│       │   │   ├── paginated-response.dto.ts
│       │   │   ├── pagination-query.dto.ts
│       │   │   ├── query-tour.dto.ts
│       │   │   ├── search-tour.dto.ts
│       │   │   └── update-tour.dto.ts
│       │   └── schemas/
│       │       ├── analyzed-review.schema.ts
│       │       ├── raw-review.schema.ts
│       │       └── tour.schema.ts
│       └── users/
│           ├── users.controller.ts
│           ├── users.module.ts
│           ├── users.service.ts
│           ├── dto/
│           │   ├── reset-password.dto.ts
│           │   ├── send-otp.dto.ts
│           │   ├── update-profile.dto.ts
│           │   └── verify-otp.dto.ts
│           └── schemas/
│               └── user.shema.ts
└── test/
    ├── app.e2e-spec.ts
    └── jest-e2e.json